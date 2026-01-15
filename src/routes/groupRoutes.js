import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
    createGroup,
    getUserGroups,
    getGroupById,
    addMember,
    removeMember,
    leaveGroup,
    deleteGroup
} from "../controllers/groupController.js";

const router = express.Router();

router.post("/", authMiddleware, createGroup);
router.get("/", authMiddleware, getUserGroups);
router.get("/:id", authMiddleware, getGroupById);
router.post("/:id/members", authMiddleware, addMember);
router.delete("/:id/members", authMiddleware, removeMember);
router.post("/:id/leave", authMiddleware, leaveGroup);
router.delete("/:id", authMiddleware, deleteGroup);

export default router;
