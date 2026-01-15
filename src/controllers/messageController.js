import Message from "../models/Message.js";
import User from "../models/User.js";
import Group from "../models/Group.js";

// Send a message (direct)
export const sendMessage = async (req, res) => {
  try {
    const sender = req.user.id;
    const { receiver, content, replyTo, mentions } = req.body;

    if (!receiver || !content) {
      return res.status(400).json({ message: "Receiver and content required" });
    }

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
      replyTo: replyTo || null,
      mentions: mentions || [],
      timestamp: new Date(),
    });

    await message.save();

    // Populate replyTo if exists
    if (replyTo) {
      await message.populate("replyTo", "content sender");
    }

    const msgObj = message.toObject();
    msgObj.sender = msgObj.sender.toString();
    msgObj.receiver = msgObj.receiver.toString();
    msgObj.id = msgObj._id.toString();

    res.status(201).json(msgObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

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

// Get all messages with a specific user
export const getMessages = async (req, res) => {
  try {
    const userId = req.params.userId;
    const myId = req.user.id;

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
      msgObj.id = msgObj._id.toString();
      return msgObj;
    });

    res.status(200).json(normalizedMessages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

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
      message.content = "[DELETED]";
      message.isDeleted = true;
      message.fileUrl = null;
      message.fileType = null;
      message.fileName = null;
      message.reactions = [];
      await message.save();
      res.json({ message: "Message deleted for everyone", data: message });
    } else {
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
    const { receiver, groupId, replyTo, mentions } = req.body;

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

    const message = new Message({
      sender,
      receiver: receiver || null,
      groupId: groupId || null,
      content: req.body.content || "",
      fileUrl,
      fileType,
      fileName: req.file.originalname,
      replyTo: replyTo || null,
      mentions: mentions ? JSON.parse(mentions) : [],
      timestamp: new Date(),
    });

    await message.save();

    await message.populate("sender", "name avatar");

    const msgObj = message.toObject();
    msgObj.sender = typeof msgObj.sender === 'object' ? msgObj.sender : { _id: msgObj.sender };
    if (msgObj.receiver) msgObj.receiver = msgObj.receiver.toString();
    msgObj.id = msgObj._id.toString();

    res.status(201).json(msgObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark messages as read (direct)
export const markMessagesAsRead = async (req, res) => {
  try {
    const { chatId } = req.params;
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

// Clear chat
export const clearChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const myId = req.user.id;

    const messages = await Message.find({
      $or: [
        { sender: myId, receiver: chatId },
        { sender: chatId, receiver: myId }
      ]
    });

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
