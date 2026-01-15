import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";
<<<<<<< HEAD
import {
    sendMessage,
    getMessages,
    editMessage,
    deleteMessage,
    uploadFile,
    markMessagesAsRead,
    clearChat,
    sendGroupMessage,
    getGroupMessages,
    addReaction,
    removeReaction,
    markGroupMessagesAsSeen
} from "../controllers/messageController.js";

const router = express.Router();

// Direct message routes
=======
import { sendMessage, getMessages, editMessage, deleteMessage, uploadFile, markMessagesAsRead, clearChat } from "../controllers/messageController.js";

const router = express.Router();

>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
router.post("/send", authMiddleware, sendMessage);
router.get("/:userId", authMiddleware, getMessages);
router.put("/:id", authMiddleware, editMessage);
router.delete("/:id", authMiddleware, deleteMessage);
router.post("/upload", authMiddleware, upload.single("file"), uploadFile);
router.put("/read/:chatId", authMiddleware, markMessagesAsRead);
router.delete("/clear/:chatId", authMiddleware, clearChat);

<<<<<<< HEAD
// Group message routes
router.post("/group/:groupId", authMiddleware, sendGroupMessage);
router.get("/group/:groupId", authMiddleware, getGroupMessages);
router.put("/group/:groupId/seen", authMiddleware, markGroupMessagesAsSeen);

// Reaction routes
router.post("/:id/reaction", authMiddleware, addReaction);
router.delete("/:id/reaction", authMiddleware, removeReaction);

export default router;
=======
export default router;

>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
