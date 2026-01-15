import Message from "../models/Message.js";
import User from "../models/User.js";

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const sender = req.user.id;
    const { receiver, content } = req.body;

    if (!receiver || !content) {
      return res.status(400).json({ message: "Receiver and content required" });
    }

    // Check if users are friends
    const senderUser = await User.findById(sender);
    if (!senderUser) {
      return res.status(404).json({ message: "Sender not found" });
    }

    if (!senderUser.friends.includes(receiver)) {
      return res.status(403).json({ message: "You can only message your friends" });
    }

    const message = new Message({
      sender,
      receiver,
      content,
      timestamp: new Date(),
    });

    await message.save();

    // Normalize response
    const msgObj = message.toObject();
    msgObj.sender = msgObj.sender.toString();
    msgObj.receiver = msgObj.receiver.toString();
    msgObj.id = msgObj._id.toString();

    res.status(201).json(msgObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all messages with a specific user
export const getMessages = async (req, res) => {
  try {
    const userId = req.params.userId;
    const myId = req.user.id;

    // Check if users are friends
    const currentUser = await User.findById(myId);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!currentUser.friends.includes(userId)) {
      return res.status(403).json({ message: "You can only view messages with your friends" });
    }

    const messages = await Message.find({
      $or: [
        { sender: myId, receiver: userId },
        { sender: userId, receiver: myId }
      ]
    }).sort({ timestamp: 1 });

    // Filter out messages that are deleted for the current user
    const filteredMessages = messages.filter(msg => !msg.deletedFor.includes(myId));

    // Normalize IDs to ensure frontend consistency
    const normalizedMessages = filteredMessages.map(msg => {
      const msgObj = msg.toObject();
      // Ensure sender and receiver are string IDs (not ObjectId)
      msgObj.sender = msgObj.sender.toString();
      msgObj.receiver = msgObj.receiver.toString();
      // Add 'id' field as alias for '_id' for frontend compatibility
      msgObj.id = msgObj._id.toString();
      return msgObj;
    });

    res.status(200).json(normalizedMessages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Edit a message
export const editMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (message.sender.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized to edit this message" });
    }

    message.content = content;
    message.isEdited = true;
    await message.save();

    res.json({ message: "Message updated", data: message });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a message
export const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { deleteForEveryone } = req.body;
    const userId = req.user.id;

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (message.sender.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized to delete this message" });
    }

    if (deleteForEveryone) {
      // Mark as deleted for everyone (WhatsApp style)
      message.content = "[DELETED]"; // Placeholder content
      message.isDeleted = true;
      message.fileUrl = null; // Remove file if any
      message.fileType = null;
      message.fileName = null;
      await message.save();
      res.json({ message: "Message deleted for everyone", data: message });
    } else {
      // Delete for me only
      if (!message.deletedFor.includes(userId)) {
        message.deletedFor.push(userId);
        await message.save();
      }
      res.json({ message: "Message deleted for you", data: message });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Upload file/image in message
export const uploadFile = async (req, res) => {
  try {
    const sender = req.user.id;
    const { receiver, groupId } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Check friendship for direct messages
    if (receiver && !groupId) {
      const senderUser = await User.findById(sender);
      if (!senderUser || !senderUser.friends.includes(receiver)) {
        return res.status(403).json({ message: "You can only send files to your friends" });
      }
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const fileType = req.file.mimetype.split("/")[0]; // image, video, application, etc.

    const message = new Message({
      sender,
      receiver: receiver || null,
      groupId: groupId || null,
      content: req.body.content || "",
      fileUrl,
      fileType,
      fileName: req.file.originalname,
      timestamp: new Date(),
    });

    await message.save();

    // Normalize response
    const msgObj = message.toObject();
    msgObj.sender = msgObj.sender.toString();
    if (msgObj.receiver) msgObj.receiver = msgObj.receiver.toString();
    msgObj.id = msgObj._id.toString();

    res.status(201).json(msgObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// Mark messages as read
export const markMessagesAsRead = async (req, res) => {
  try {
    const { chatId } = req.params; // ID of the user whose messages I am reading
    const myId = req.user.id;

    await Message.updateMany(
      { sender: chatId, receiver: myId, status: { $ne: "seen" } },
      { $set: { status: "seen" } }
    );

    res.json({ message: "Messages marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Clear chat - delete all messages with a specific user (for current user only)
export const clearChat = async (req, res) => {
  try {
    const { chatId } = req.params; // ID of the user whose chat to clear
    const myId = req.user.id;

    // Find all messages between me and the other user
    const messages = await Message.find({
      $or: [
        { sender: myId, receiver: chatId },
        { sender: chatId, receiver: myId }
      ]
    });

    // Add myId to deletedFor array for all messages
    for (const message of messages) {
      if (!message.deletedFor.includes(myId)) {
        message.deletedFor.push(myId);
        await message.save();
      }
    }

    res.json({ message: "Chat cleared successfully", count: messages.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
