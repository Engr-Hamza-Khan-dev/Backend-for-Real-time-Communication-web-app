import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import { OAuth2Client } from "google-auth-library";
import { sendOTPEmail, sendPasswordResetEmail } from "../utils/emailService.js";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// ---- Google OAuth Controller ----
export const googleAuth = async (req, res) => {
  const { id_token } = req.body;
  try {
    const ticket = await client.verifyIdToken({
      idToken: id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    let user = await User.findOne({ email: payload.email });
    if (!user) {
      user = await User.create({
        name: payload.name || payload.email.split("@")[0],
        email: payload.email,
        password: Math.random().toString(36).slice(-8), // dummy password
        isVerified: true, // Google login is treated as verified
      });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Store old token for force logout
    const oldToken = user.activeSessionToken;

    // Update active session token
    user.activeSessionToken = token;
    await user.save();

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        avatar: user.avatar,
        isVerified: user.isVerified,
      },
      oldToken, // Send old token to backend for socket notification
    });
  } catch (e) {
    res
      .status(401)
      .json({ message: "Invalid Google login", error: e.message });
  }
};

// ---- Register user with OTP ----
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    let existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 60 * 1000); // 60 seconds

    const user = new User({
      name,
      email,
      password: hashedPassword,
      isVerified: false, // Enforce verification
      otpCode: otp,
      otpExpiresAt: otpExpiresAt
    });

    await user.save();

    // Send OTP email
    try {
      await sendOTPEmail(user.email, otp, user.name);
    } catch (emailErr) {
      console.error("Failed to send OTP email:", emailErr);
      // STRICT MODE: If email fails, delete the user and fail registration
      await User.findByIdAndDelete(user._id);
      return res.status(400).json({
        message: "Registration failed: Could not send verification email. Please provide a valid email address."
      });
    }

    res.status(201).json({
      message: "Registration successful! Please verify your email.",
      email: user.email,
      needsVerification: true
    });
  } catch (error) {
    console.log(error);
    res
      .status(500)
      .json({ message: "Server error: " + error.message, error: error.message });
  }
};

// ---- Resend OTP ----
export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "Email already verified" });

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otpCode = otp;
    user.otpExpiresAt = new Date(Date.now() + 60 * 1000); // 60 seconds
    await user.save();

    await sendOTPEmail(user.email, otp, user.name);

    res.json({ message: "New OTP sent to your email" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ---- Login user (email/password) ----
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid password" });

    // Check if verified
    if (!user.isVerified) {
      return res.status(400).json({
        message: "Please verify your email first",
        needsVerification: true,
        email: user.email
      });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Store old token for force logout
    const oldToken = user.activeSessionToken;

    // Update active session token
    user.activeSessionToken = token;
    await user.save();

    res.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        avatar: user.avatar,
        isVerified: user.isVerified,
      },
      token,
      oldToken, // Send old token to backend for socket notification
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error: " + error.message, error: error.message });
  }
};

// ---- Verify OTP ----
export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    if (user.isVerified) {
      return res.status(400).json({ message: "Email already verified" });
    }

    if (!user.otpCode || user.otpCode !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > user.otpExpiresAt) {
      return res.status(400).json({ message: "OTP expired. Please request a new one." });
    }

    user.isVerified = true;
    user.otpCode = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    res.json({ message: "Email verified successfully! You can now log in." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ---- Forgot Password ----
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if user exists
      return res.json({ message: "If that email exists, an OTP has been sent." });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetToken = otp; // Store OTP in resetToken field
    user.resetTokenExpiry = new Date(Date.now() + 60 * 1000); // 60 seconds
    await user.save();

    // Send reset email with OTP
    try {
      await sendPasswordResetEmail(user.email, otp, user.name);
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      // Fallback for dev
      try {
        const fs = await import("fs");
        const path = await import("path");
        fs.writeFileSync(path.join(process.cwd(), "reset_otp.txt"), otp);
      } catch (e) { }
    }

    return res.json({ message: "OTP sent to your email." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ---- Reset Password ----
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({
      email: email,
      resetToken: otp,
      resetTokenExpiry: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ message: "Password reset successful! You can now log in." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

