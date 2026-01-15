import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
  content: { type: String },
  status: { type: String, enum: ["sent", "delivered", "seen"], default: "sent" },
  isEdited: { type: Boolean, default: false },
<<<<<<< HEAD
  isDeleted: { type: Boolean, default: false },
  deletedFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
=======
  isDeleted: { type: Boolean, default: false }, // For "delete for everyone"
  deletedFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // For "delete for me"
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
  fileUrl: { type: String },
  fileType: { type: String },
  fileName: { type: String },
  timestamp: { type: Date, default: Date.now },
<<<<<<< HEAD

  // Instagram-like features
  reactions: [{
    emoji: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    timestamp: { type: Date, default: Date.now }
  }],

  // Reply to specific message
  replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "Message" },

  // @mentions
  mentions: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

  // Seen by (for group messages)
  seenBy: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    seenAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

// Indexes for faster queries
messageSchema.index({ sender: 1, receiver: 1, timestamp: -1 });
messageSchema.index({ groupId: 1, timestamp: -1 });
messageSchema.index({ replyTo: 1 });

=======
}, { timestamps: true });

>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
export default mongoose.model("Message", messageSchema);
