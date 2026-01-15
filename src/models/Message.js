import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
  content: { type: String },
  status: { type: String, enum: ["sent", "delivered", "seen"], default: "sent" },
  isEdited: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false }, // For "delete for everyone"
  deletedFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // For "delete for me"
  fileUrl: { type: String },
  fileType: { type: String },
  fileName: { type: String },
  timestamp: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model("Message", messageSchema);
