import nodemailer from "nodemailer";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load .env file
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });

console.log("📧 Testing Email Configuration...");
console.log(`User: ${process.env.EMAIL_USER}`);
// Don't log the full password
console.log(`Pass: ${process.env.EMAIL_PASS ? "********" : "NOT SET"}`);

if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error("❌ Error: EMAIL_USER or EMAIL_PASS is missing in .env file");
    process.exit(1);
}

console.log("Creating transporter...");
const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // Use STARTTLS
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
    connectionTimeout: 5000, // 5 seconds
    greetingTimeout: 5000,
    socketTimeout: 5000,
});

console.log("Transporter created. Verifying...");
transporter.verify((err, success) => {
    if (err) {
        console.error("❌ Verification failed:", err.message);
    } else {
        console.log("✅ Verification successful!");
    }
});

const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER, // Send to yourself
    subject: "Fsociety Email Test 🚀",
    text: "If you are reading this, your email configuration is working perfectly! You will receive OTPs here.",
};

async function sendTestEmail() {
    try {
        console.log("Attempting to send test email...");
        await transporter.sendMail(mailOptions);
        console.log("✅ Success! Test email sent to " + process.env.EMAIL_USER);
        console.log("Check your inbox (and spam folder).");
    } catch (error) {
        console.error("❌ Failed to send email:");
        console.error(error.message);

        if (error.code === 'EAUTH') {
            console.log("\n" + "=".repeat(50));
            console.log("💡 GMAIL AUTHENTICATION FAILED");
            console.log("=".repeat(50));
            console.log("1. Go to: https://myaccount.google.com/security");
            console.log("2. Verify '2-Step Verification' is ON.");
            console.log("3. Search for 'App Passwords' in the search bar.");
            console.log("4. Create an app password (select 'Mail' and 'Windows Computer').");
            console.log("5. Copy the 16-character code.");
            console.log("6. Update EMAIL_PASS in your .env file with this code.");
            console.log("7. Restart your backend server.");
            console.log("=".repeat(50));
        } else {
            console.log("\n💡 Check if your EMAIL_USER is correct and you have internet connection.");
        }
    }
}

sendTestEmail();
