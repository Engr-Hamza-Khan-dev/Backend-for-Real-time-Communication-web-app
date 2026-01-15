#!/usr/bin/env node
// scripts/clear_db.js
// Safe, interactive DB cleanup script. It reads MONGO_URI from .env and
// drops selected collections after user confirmation.

import dotenv from "dotenv";
import mongoose from "mongoose";
import readline from "readline";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("MONGO_URI is not set in .env. Aborting.");
  process.exit(1);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

const collectionsAvailable = ["users", "messages", "groups"];

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function main() {
  console.log("This script will drop collections from your MongoDB database.");
  console.log("Connected DB:", MONGO_URI.split("@").pop?.() || MONGO_URI);
  console.log("Available collections:", collectionsAvailable.join(", "));

  const answer = (await ask("Type collections to drop (comma-separated), or `all` to drop all listed collections. Type `cancel` to abort: ")).trim();

  if (!answer || answer.toLowerCase() === "cancel") {
    console.log("Aborted by user.");
    rl.close();
    process.exit(0);
  }

  let toDrop = [];
  if (answer.toLowerCase() === "all") {
    toDrop = collectionsAvailable.slice();
  } else {
    toDrop = answer.split(",").map(s => s.trim()).filter(Boolean);
    // validate
    const invalid = toDrop.filter(c => !collectionsAvailable.includes(c));
    if (invalid.length) {
      console.error("Invalid collection names:", invalid.join(", "));
      rl.close();
      process.exit(1);
    }
  }

  const confirm = (await ask(`Are you sure you want to DROP the following collections: ${toDrop.join(", ")} ? This is irreversible. Type 'yes' to continue: `)).trim();
  if (confirm !== "yes") {
    console.log("Not confirmed. Aborting.");
    rl.close();
    process.exit(0);
  }

  rl.close();

  try {
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    const db = mongoose.connection.db;

    for (const coll of toDrop) {
      const exists = (await db.listCollections({ name: coll }).toArray()).length > 0;
      if (!exists) {
        console.log(`Collection '${coll}' does not exist — skipping.`);
        continue;
      }
      await db.dropCollection(coll);
      console.log(`Dropped collection: ${coll}`);
    }

    console.log("Done.");
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Error while clearing DB:", err);
    try { await mongoose.disconnect(); } catch(e) {}
    process.exit(1);
  }
}

main();
