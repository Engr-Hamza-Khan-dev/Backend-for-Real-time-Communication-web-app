import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";
import {
    createGroup,
    getUserGroups,
    getGroupById,
    updateGroupInfo,
    updateGroupSettings,
    uploadGroupAvatar,
    makeAdmin,
    removeAdmin,
    muteGroup,
    unmuteGroup,
    addMember,
    removeMember,
    leaveGroup,
    deleteGroup
} from "../controllers/groupController.js";

const router = express.Router();

// Basic group operations
router.post("/", authMiddleware, createGroup);
router.get("/", authMiddleware, getUserGroups);
router.get("/:id", authMiddleware, getGroupById);
router.delete("/:id", authMiddleware, deleteGroup);

// Group info & settings
router.put("/:id/info", authMiddleware, updateGroupInfo);
router.put("/:id/settings", authMiddleware, updateGroupSettings);
router.post("/:id/avatar", authMiddleware, upload.single("avatar"), uploadGroupAvatar);

// Admin management
router.post("/:id/admin/:userId", authMiddleware, makeAdmin);
router.delete("/:id/admin/:userId", authMiddleware, removeAdmin);

// Member management
router.post("/:id/members", authMiddleware, addMember);
router.delete("/:id/members", authMiddleware, removeMember);
router.post("/:id/leave", authMiddleware, leaveGroup);

// Mute/unmute
router.post("/:id/mute", authMiddleware, muteGroup);
router.delete("/:id/mute", authMiddleware, unmuteGroup);

export default router;
