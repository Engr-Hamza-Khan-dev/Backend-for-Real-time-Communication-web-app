import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";
import fs from "fs";

dotenv.config();

function log(msg) {
    console.log(msg);
    try {
        fs.appendFileSync("creation_log.txt", msg + "\n");
    } catch (e) { }
}

const createDemoUser = async () => {
    try {
        log("Starting demo user creation...");
        await mongoose.connect(process.env.MONGO_URI);
        log("✅ Connected to MongoDB");

        // Check if user exists
        const email = "demo@example.com";
        const existing = await User.findOne({ email });
        if (existing) {
            log("⚠️ Demo user already exists. Removing...");
            await User.deleteOne({ email });
        }

        const hashedPassword = await bcrypt.hash("password123", 10);

        const user = new User({
            name: "Demo User",
            email,
            password: hashedPassword,
            isVerified: true, // BYPASS OTP
            bio: "I am a demo user",
            avatar: "",
            onlineStatus: false
        });

        await user.save();
        log("✅ Demo user created successfully!");
        log("📧 Email: demo@example.com");
        log("🔑 Password: password123");

        process.exit(0);
    } catch (error) {
        log("❌ Error creating demo user: " + error.message);
        process.exit(1);
    }
};

createDemoUser();
