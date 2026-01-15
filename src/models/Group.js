import mongoose from "mongoose";

const groupSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, default: "" },
    avatar: { type: String, default: "" },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    admins: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
<<<<<<< HEAD

    // Instagram-like settings
    settings: {
        onlyAdminsCanMessage: { type: Boolean, default: false },
        approvalRequired: { type: Boolean, default: false },
    },

    // Users who have muted this group
    mutedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    // Last message preview for sidebar
    lastMessage: {
        content: { type: String, default: "" },
        sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        timestamp: { type: Date },
        messageType: { type: String, enum: ["text", "image", "file", "audio"], default: "text" }
    }
}, { timestamps: true });

// Index for faster queries
groupSchema.index({ members: 1 });
groupSchema.index({ "lastMessage.timestamp": -1 });

=======
}, { timestamps: true });

>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
export default mongoose.model("Group", groupSchema);
