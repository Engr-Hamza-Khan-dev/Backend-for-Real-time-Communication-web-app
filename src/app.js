import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const app = express();

// ===== Middleware =====
<<<<<<< HEAD
app.use(cors());
=======
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));

>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
app.use(express.json());

// ===== MongoDB Connection =====
const connectDB = async (retryCount = 0, maxRetries = 3) => {
  try {
    console.log(`🔄 Attempting to connect to MongoDB... (Attempt ${retryCount + 1}/${maxRetries + 1})`);
<<<<<<< HEAD

    await mongoose.connect(process.env.MONGO_URI, {
=======
const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/test";
    await mongoose.connect(mongoUri, {
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626
      serverSelectionTimeoutMS: 5000, // Timeout after 5s
      socketTimeoutMS: 45000,
      family: 4, // Use IPv4, bypass IPv6
      connectTimeoutMS: 10000,
    });

    console.log("✅ MongoDB connected successfully");
    return true;
  } catch (err) {
    console.error(`❌ MongoDB connection error (Attempt ${retryCount + 1}):`, err.message);

    // Retry logic with exponential backoff
    if (retryCount < maxRetries) {
      const delay = Math.min(1000 * Math.pow(2, retryCount), 10000); // Max 10s delay
      console.log(`⏳ Retrying in ${delay / 1000} seconds...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return connectDB(retryCount + 1, maxRetries);
    }

    // Final failure after all retries
    console.error("\n⚠️  ========================================");
    console.error("⚠️  MONGODB CONNECTION FAILED");
    console.error("⚠️  Server will continue running, but database features won't work.");
    console.error("⚠️  ========================================\n");
    console.error("📋 Troubleshooting steps:");
    console.error("  1. Check if MongoDB URI is correct in .env file");
    console.error("  2. Verify your IP is whitelisted in MongoDB Atlas (Network Access)");
    console.error("     → Go to: https://cloud.mongodb.com/ → Network Access → Add IP Address");
    console.error("  3. Check if network/firewall allows MongoDB connections (port 27017)");
    console.error("  4. Verify internet connection is stable");
    console.error("  5. Try temporarily disabling VPN/antivirus");

    if (err.message.includes('querySrv') || err.message.includes('ETIMEOUT')) {
      console.error("\n💡 DNS/Network Issue Detected:");
      console.error("  → The SRV DNS lookup for MongoDB Atlas is timing out");
      console.error("  → This usually means network/firewall is blocking DNS queries");
      console.error("  → Try using a standard connection string instead of mongodb+srv://");
      console.error("  → Get it from MongoDB Atlas: Connect → Drivers → Connection String");
    }
    console.error("\n");

    return false;
  }
};

// Connect to MongoDB (non-blocking)
<<<<<<< HEAD
connectDB();
=======
await connectDB();
>>>>>>> cdc6ce7817388cd1c6e4f8048f965507f987b626

// this file DOES NOT contain any routes
// routes are added in server.js

export default app;
