import express from "express";
import { registerUser, loginUser, googleAuth, verifyOTP, forgotPassword, resetPassword, resendOTP } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", googleAuth);
router.post("/verify-otp", verifyOTP);
router.post("/resend-otp", resendOTP);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

router.post("/reset-password", resetPassword);

export default router;

