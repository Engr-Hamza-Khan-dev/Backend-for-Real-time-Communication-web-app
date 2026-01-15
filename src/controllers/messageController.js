import Message from "../models/Message.js";
import User from "../models/User.js";
<<<<<<< HEAD
import Group from "../models/Group.js";

// Send a message (direct)
export const sendMessage = async (req, res) => {
  try {
    const sender = req.user.id;
    const { receiver, content, replyTo, mentions } = req.body;
=======

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const sender = req.user.id;
    const { receiver, content } = req.body;
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626

    if (!receiver || !content) {
      return res.status(400).json({ message: "Receiver and content required" });
    }

<<<<<<< HEAD
=======
    // Check if users are friends
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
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
<<<<<<< HEAD
      replyTo: replyTo || null,
      mentions: mentions || [],
=======
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
      timestamp: new Date(),
    });

    await message.save();

<<<<<<< HEAD
    // Populate replyTo if exists
    if (replyTo) {
      await message.populate("replyTo", "content sender");
    }

=======
    // Normalize response
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
    const msgObj = message.toObject();
    msgObj.sender = msgObj.sender.toString();
    msgObj.receiver = msgObj.receiver.toString();
    msgObj.id = msgObj._id.toString();

    res.status(201).json(msgObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

<<<<<<< HEAD
// Send group message
export const sendGroupMessage = async (req, res) => {
  try {
    const sender = req.user.id;
    const { groupId } = req.params;
    const { content, replyTo, mentions } = req.body;

    if (!content) {
      return res.status(400).json({ message: "Content required" });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (!group.members.map(m => m.toString()).includes(sender)) {
      return res.status(403).json({ message: "You are not a member of this group" });
    }

    // Check if only admins can message
    if (group.settings.onlyAdminsCanMessage) {
      if (!group.admins.map(a => a.toString()).includes(sender)) {
        return res.status(403).json({ message: "Only admins can send messages in this group" });
      }
    }

    const message = new Message({
      sender,
      groupId,
      content,
      replyTo: replyTo || null,
      mentions: mentions || [],
      timestamp: new Date(),
    });

    await message.save();

    // Update group's last message
    group.lastMessage = {
      content: content.substring(0, 100),
      sender,
      timestamp: new Date(),
      messageType: "text"
    };
    await group.save();

    // Populate for response
    await message.populate("sender", "name avatar");
    if (replyTo) {
      await message.populate({
        path: "replyTo",
        select: "content sender",
        populate: { path: "sender", select: "name" }
      });
    }

    const msgObj = message.toObject();
    msgObj.id = msgObj._id.toString();

    res.status(201).json(msgObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get group messages
export const getGroupMessages = async (req, res) => {
  try {
    const { groupId } = req.params;
    const userId = req.user.id;
    const { limit = 50, before } = req.query;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (!group.members.map(m => m.toString()).includes(userId)) {
      return res.status(403).json({ message: "You are not a member of this group" });
    }

    let query = { groupId, isDeleted: false };
    if (before) {
      query.timestamp = { $lt: new Date(before) };
    }

    const messages = await Message.find(query)
      .populate("sender", "name avatar")
      .populate("reactions.user", "name")
      .populate({
        path: "replyTo",
        select: "content sender",
        populate: { path: "sender", select: "name" }
      })
      .populate("mentions", "name")
      .populate("seenBy.user", "name")
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    // Filter messages deleted for this user
    const filteredMessages = messages
      .filter(msg => !msg.deletedFor.includes(userId))
      .reverse(); // Return in chronological order

    const normalizedMessages = filteredMessages.map(msg => {
      const msgObj = msg.toObject();
      msgObj.id = msgObj._id.toString();
      return msgObj;
    });

    res.status(200).json(normalizedMessages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

=======
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
// Get all messages with a specific user
export const getMessages = async (req, res) => {
  try {
    const userId = req.params.userId;
    const myId = req.user.id;

<<<<<<< HEAD
=======
    // Check if users are friends
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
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
<<<<<<< HEAD
    })
      .populate("reactions.user", "name")
      .populate({
        path: "replyTo",
        select: "content sender",
        populate: { path: "sender", select: "name" }
      })
      .sort({ timestamp: 1 });

    const filteredMessages = messages.filter(msg => !msg.deletedFor.includes(myId));

    const normalizedMessages = filteredMessages.map(msg => {
      const msgObj = msg.toObject();
      msgObj.sender = msgObj.sender.toString();
      msgObj.receiver = msgObj.receiver.toString();
=======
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
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
      msgObj.id = msgObj._id.toString();
      return msgObj;
    });

    res.status(200).json(normalizedMessages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

<<<<<<< HEAD
// Add reaction to message
export const addReaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { emoji } = req.body;
    const userId = req.user.id;

    if (!emoji) {
      return res.status(400).json({ message: "Emoji required" });
    }

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    // Remove existing reaction from this user if any
    message.reactions = message.reactions.filter(
      r => r.user.toString() !== userId
    );

    // Add new reaction
    message.reactions.push({ emoji, user: userId });
    await message.save();

    await message.populate("reactions.user", "name avatar");

    res.json({ message: "Reaction added", reactions: message.reactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Remove reaction from message
export const removeReaction = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    message.reactions = message.reactions.filter(
      r => r.user.toString() !== userId
    );
    await message.save();

    res.json({ message: "Reaction removed", reactions: message.reactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark group messages as seen
export const markGroupMessagesAsSeen = async (req, res) => {
  try {
    const { groupId } = req.params;
    const userId = req.user.id;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // Update all unread messages in this group
    await Message.updateMany(
      {
        groupId,
        sender: { $ne: userId },
        "seenBy.user": { $ne: userId }
      },
      {
        $push: {
          seenBy: { user: userId, seenAt: new Date() }
        }
      }
    );

    res.json({ message: "Messages marked as seen" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

=======
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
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
<<<<<<< HEAD
      message.content = "[DELETED]";
      message.isDeleted = true;
      message.fileUrl = null;
      message.fileType = null;
      message.fileName = null;
      message.reactions = [];
      await message.save();
      res.json({ message: "Message deleted for everyone", data: message });
    } else {
=======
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
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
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
<<<<<<< HEAD
    const { receiver, groupId, replyTo, mentions } = req.body;
=======
    const { receiver, groupId } = req.body;
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626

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

<<<<<<< HEAD
    // Check group membership
    if (groupId) {
      const group = await Group.findById(groupId);
      if (!group || !group.members.map(m => m.toString()).includes(sender)) {
        return res.status(403).json({ message: "You are not a member of this group" });
      }

      // Update group's last message
      group.lastMessage = {
        content: req.file.mimetype.startsWith("image") ? "📷 Photo" : "📎 File",
        sender,
        timestamp: new Date(),
        messageType: req.file.mimetype.startsWith("image") ? "image" : "file"
      };
      await group.save();
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const fileType = req.file.mimetype.split("/")[0];
=======
    const fileUrl = `/uploads/${req.file.filename}`;
    const fileType = req.file.mimetype.split("/")[0]; // image, video, application, etc.
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626

    const message = new Message({
      sender,
      receiver: receiver || null,
      groupId: groupId || null,
      content: req.body.content || "",
      fileUrl,
      fileType,
      fileName: req.file.originalname,
<<<<<<< HEAD
      replyTo: replyTo || null,
      mentions: mentions ? JSON.parse(mentions) : [],
=======
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
      timestamp: new Date(),
    });

    await message.save();

<<<<<<< HEAD
    await message.populate("sender", "name avatar");

    const msgObj = message.toObject();
    msgObj.sender = typeof msgObj.sender === 'object' ? msgObj.sender : { _id: msgObj.sender };
=======
    // Normalize response
    const msgObj = message.toObject();
    msgObj.sender = msgObj.sender.toString();
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
    if (msgObj.receiver) msgObj.receiver = msgObj.receiver.toString();
    msgObj.id = msgObj._id.toString();

    res.status(201).json(msgObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

<<<<<<< HEAD
// Mark messages as read (direct)
export const markMessagesAsRead = async (req, res) => {
  try {
    const { chatId } = req.params;
=======


// Mark messages as read
export const markMessagesAsRead = async (req, res) => {
  try {
    const { chatId } = req.params; // ID of the user whose messages I am reading
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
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

<<<<<<< HEAD
// Clear chat
export const clearChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const myId = req.user.id;

=======
// Clear chat - delete all messages with a specific user (for current user only)
export const clearChat = async (req, res) => {
  try {
    const { chatId } = req.params; // ID of the user whose chat to clear
    const myId = req.user.id;

    // Find all messages between me and the other user
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
    const messages = await Message.find({
      $or: [
        { sender: myId, receiver: chatId },
        { sender: chatId, receiver: myId }
      ]
    });

<<<<<<< HEAD
=======
    // Add myId to deletedFor array for all messages
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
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
