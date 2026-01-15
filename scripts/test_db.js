import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

console.log("TEST: Starting connection test...");
const uri = process.env.MONGO_URI;
console.log("TEST: URI found:", uri ? "Yes" : "No");

try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log("TEST: Connected successfully!");
    process.exit(0);
} catch (err) {
    console.error("TEST: Connection failed:", err.message);
    process.exit(1);
}
