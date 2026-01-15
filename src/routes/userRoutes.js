import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

import {
  getCurrentUser,
  getAllUsers,
  getUserById,
  updateProfile,
  uploadAvatar,
  searchUsers,
  followUser,
  acceptRequest,
  rejectRequest,
  getRequests,
  getSentRequests,
  cancelRequest,
  getFriends,
  unfriend,
  checkUsername
} from "../controllers/userController.js";

const router = express.Router();

// User info routes
router.get("/me", authMiddleware, getCurrentUser);
router.put("/profile", authMiddleware, updateProfile);
router.get("/check-username/:username", authMiddleware, checkUsername);
router.post("/avatar", authMiddleware, upload.single("avatar"), uploadAvatar);

// Friend system routes (specific routes before :id)
router.get("/search", authMiddleware, searchUsers);
router.get("/requests", authMiddleware, getRequests);
router.get("/sent-requests", authMiddleware, getSentRequests);
router.get("/friends", authMiddleware, getFriends);

router.post("/follow/:id", authMiddleware, followUser);
router.post("/accept/:id", authMiddleware, acceptRequest);
router.post("/reject/:id", authMiddleware, rejectRequest);
router.delete("/request/:id", authMiddleware, cancelRequest);
router.delete("/friend/:id", authMiddleware, unfriend);

// General user routes (parameterized routes last)
router.get("/", authMiddleware, getAllUsers);
router.get("/:id", authMiddleware, getUserById);

export default router;

