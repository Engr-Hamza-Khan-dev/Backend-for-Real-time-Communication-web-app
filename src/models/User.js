import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, unique: true, sparse: true }, // Unique username for search
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  bio: { type: String, default: "" },
  avatar: { type: String, default: "" },
  isVerified: { type: Boolean, default: false },
  otpCode: { type: String },
  otpExpiresAt: { type: Date },
  resetToken: { type: String },
  resetTokenExpiry: { type: Date },
  onlineStatus: { type: Boolean, default: false },
  lastSeen: { type: Date, default: Date.now },
  activeSessionToken: { type: String }, // Track current active session for single login
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Accepted friends
  sentRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Outgoing pending requests
  requests: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Incoming pending requests
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
export { User };
