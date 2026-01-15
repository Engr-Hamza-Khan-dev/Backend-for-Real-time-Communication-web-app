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

<<<<<<< HEAD
=======
router.post("/reset-password", resetPassword);

>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
export default router;

