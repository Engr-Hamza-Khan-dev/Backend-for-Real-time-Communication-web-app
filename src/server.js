// src/server.js
import dotenv from "dotenv";
import express from "express";
import app from "./app.js";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import groupRoutes from "./routes/groupRoutes.js";
import User from "./models/User.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 5000;

// Attach routes
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);
app.use("/api/groups", groupRoutes);

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Health Check
app.get("/api/health", (req, res) => res.json({ status: "healthy" }));
<<<<<<< HEAD
=======
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626

// Create HTTP server
const httpServer = createServer(app);

// Create Socket.IO server
const io = new Server(httpServer, {
  cors: {
    // Allow all origins for development/local network access
<<<<<<< HEAD
    origin: "*",
=======
    origin:   process.env.FRONTEND_URL,
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
    methods: ["GET", "POST"],
  },
});

// Track online users
const onlineUsers = new Map(); // userId -> socketId
const tokenToUserId = new Map(); // token -> userId (for force logout)

// Socket.IO events
io.on("connection", (socket) => {
  console.log("🔌 Socket connected", socket.id);

  // User joins with their ID
  socket.on("join", async (userId, token) => {
    if (!userId) return;
    socket.join(userId);
    onlineUsers.set(userId, socket.id);

    // Store token mapping for this session
    if (token) {
      tokenToUserId.set(token, userId);
      socket.token = token; // Store token on socket for cleanup
    }

    // Update database: set user online
    try {
      await User.findByIdAndUpdate(userId, {
        onlineStatus: true,
        lastSeen: new Date()
      });
    } catch (err) {
      console.error("Error updating user online status:", err);
    }

    // Send current online users to the newly joined user
    const currentOnlineUsers = Array.from(onlineUsers.keys());
    socket.emit("online-users", currentOnlineUsers);

    // Broadcast user online status to everyone else
    io.emit("user-status-change", { userId, online: true });
    console.log(`✅ User ${userId} joined and is online`);
  });

  // Real-time message sending
  socket.on("send-message", (data) => {
    const { receiverId, groupId, message } = data;

    if (groupId) {
      // Send to group
      io.to(groupId).emit("new-message", message);
    } else if (receiverId) {
      // Send to specific user
      io.to(receiverId).emit("new-message", message);
      // Also emit delivered status
      io.to(message.sender).emit("message-delivered", { messageId: message._id });
    }
  });

  // Message delivered
  socket.on("message-delivered", ({ messageId, userId }) => {
    io.to(userId).emit("message-status-update", { messageId, status: "delivered" });
  });

  // Messages read
  socket.on("messages-read", ({ from, to }) => {
    // When user reads messages, notify the sender
    io.to(to).emit("messages-read", { from });
  });

  // Message seen/read (individual message)
  socket.on("message-seen", ({ messageId, userId }) => {
    io.to(userId).emit("message-status-update", { messageId, status: "seen" });
  });

  // Typing indicator
  socket.on("typing", ({ receiverId, userId, userName }) => {
    io.to(receiverId).emit("typing", { userId, userName });
  });

  socket.on("stop-typing", ({ receiverId, userId }) => {
    io.to(receiverId).emit("stop-typing", { userId });
  });

  // Message edited
  socket.on("message-edited", ({ messageId, receiverId, updatedMessage, newContent }) => {
    // Ensure we send an object with _id so the frontend can find it in the messages array
    const msgToEmit = updatedMessage || { _id: messageId, content: newContent, isEdited: true };
    io.to(receiverId).emit("message-updated", msgToEmit);
  });

  // Message deleted
  socket.on("message-deleted", ({ messageId, receiverId, deleteForEveryone, message }) => {
    io.to(receiverId).emit("message-deleted", { messageId, deleteForEveryone, message });
  });

  // WebRTC signaling events
  socket.on("call-offer", ({ from, to, offer, callType }) => {
    if (!to || !offer) return;
    io.to(to).emit("call-offer", { from, offer, callType });
  });

  socket.on("call-answer", ({ from, to, answer }) => {
    if (!to || !answer) return;
    io.to(to).emit("call-answer", { from, answer });
  });

  socket.on("ice-candidate", ({ to, candidate }) => {
    if (!to || !candidate) return;
    io.to(to).emit("ice-candidate", { candidate });
  });

  socket.on("call-ended", ({ to }) => {
    if (!to) return;
    io.to(to).emit("call-ended");
  });

  // Friend request events
  socket.on("friend-request-sent", ({ to, from, fromName }) => {
    if (!to) return;
    io.to(to).emit("friend-request-received", { from, fromName });
  });

  socket.on("friend-request-accepted", ({ to, from, fromName }) => {
    if (!to) return;
    io.to(to).emit("friend-request-accepted-notification", { from, fromName });
  });

  socket.on("friend-request-rejected", ({ to }) => {
    if (!to) return;
    io.to(to).emit("friend-request-rejected-notification");
  });

  // Force logout - notify old session when user logs in from new device
  socket.on("force-logout", ({ oldToken }) => {
    if (!oldToken) return;

    const userId = tokenToUserId.get(oldToken);
    if (userId) {
      // Emit force-logout event to that user
      io.to(userId).emit("session-invalidated", {
        message: "You have been logged in from another device"
      });
      console.log(`🚫 Force logout sent to user ${userId} with old token`);

      // Clean up old token mapping
      tokenToUserId.delete(oldToken);
    }
  });

  // Disconnect
  socket.on("disconnect", async () => {
    // Find and remove user from online users
    let disconnectedUserId = null;
    for (const [userId, sockId] of onlineUsers.entries()) {
      if (sockId === socket.id) {
        disconnectedUserId = userId;
        onlineUsers.delete(userId);
        break;
      }
    }

    // Clean up token mapping
    if (socket.token) {
      tokenToUserId.delete(socket.token);
    }

    if (disconnectedUserId) {
      // Update database: set user offline
      try {
        await User.findByIdAndUpdate(disconnectedUserId, {
          onlineStatus: false,
          lastSeen: new Date()
        });
      } catch (err) {
        console.error("Error updating user offline status:", err);
      }

      io.emit("user-status-change", { userId: disconnectedUserId, online: false });
      console.log(`❌ User ${disconnectedUserId} disconnected`);
    }
    console.log("❌ Socket disconnected", socket.id);
  });
});

// Start server
httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 HTTP + Socket.IO server running on port ${PORT}`);
});

export { io, httpServer };

