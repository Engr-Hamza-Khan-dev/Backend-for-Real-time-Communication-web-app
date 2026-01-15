import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Create transporter
const createTransporter = () => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // Use STARTTLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    // Add timeout and retry settings
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 30000,
  });

  // Verify connection configuration
  transporter.verify(function (error, success) {
    if (error) {
      console.error("❌ Transporter verification failed:", error);
    } else {
      console.log("✅ Server is ready to take our messages");
    }
  });

  return transporter;
};

// Send OTP email
export const sendOTPEmail = async (email, otp, name) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: "Verify Your Email - Fsociety Communication",
      text: `Your verification code is: ${otp}. It expires in 10 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #7c3aed;">Welcome to Fsociety Communication! 🎉</h2>
          <p>Hi ${name},</p>
          <p>Thank you for registering. Please verify your email address using the OTP below:</p>
          <div style="background-color: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0;">
            <h1 style="color: #7c3aed; letter-spacing: 5px; margin: 0;">${otp}</h1>
          </div>
          <p>This OTP will expire in <strong>10 minutes</strong>.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 12px;">Fsociety Communication - Secure messaging for everyone</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ OTP email sent to ${email}`);

    // Still write to file for local development convenience
    try {
      const fs = await import('fs');
      const path = await import('path');
      fs.writeFileSync(path.join(process.cwd(), 'otp.txt'), otp);
    } catch (e) {
      console.warn("⚠️ Could not write OTP to local file:", e.message);
    }

    return true;
  } catch (error) {
    console.error("❌ Error sending OTP email:", error);

    // Write to file even on error so dev can still proceed
    try {
      const fs = await import('fs');
      const path = await import('path');
      fs.writeFileSync(path.join(process.cwd(), 'otp.txt'), otp);
      console.log(`ℹ️ OTP saved to local file 'otp.txt' for development: ${otp}`);
    } catch (e) { }

    // Rethrow error so controller knows it failed
    throw error;
  }
};

// Send password reset email
export const sendPasswordResetEmail = async (email, otp, name) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: "Reset Your Password - Fsociety Communication",
      text: `Your password reset code is: ${otp}. It expires in 10 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #7c3aed;">Password Reset Request 🔐</h2>
          <p>Hi ${name},</p>
          <p>We received a request to reset your password. Use the code below to reset it:</p>
          <div style="background-color: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0;">
            <h1 style="color: #7c3aed; letter-spacing: 5px; margin: 0;">${otp}</h1>
          </div>
          <p>This code will expire in <strong>10 minutes</strong>.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 12px;">Fsociety Communication - Secure messaging for everyone</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Password reset email sent to ${email}`);
    return true;
  } catch (error) {
    console.error("❌ Error sending password reset email:", error);
    throw error;
  }
};
