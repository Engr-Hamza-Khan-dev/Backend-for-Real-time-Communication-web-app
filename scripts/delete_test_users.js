#!/usr/bin/env node
// scripts/delete_test_users.js
// Interactive script to find and delete users matching a name/email regex.

import dotenv from "dotenv";
import mongoose from "mongoose";
import readline from "readline";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("MONGO_URI not set in .env — aborting.");
  process.exit(1);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Import the User model from the project
const userModelPath = path.join(__dirname, "..", "src", "models", "User.js");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
function ask(q) { return new Promise(resolve => rl.question(q, resolve)); }

async function main() {
  console.log("This will find users whose name or email matches a regex and optionally delete them.");
  console.log("Connected DB:", MONGO_URI.split('@').pop?.() || MONGO_URI);

  // Support non-interactive mode via command-line args:
  // --pattern <regex> --fields <1|2|3> --yes
  const argv = process.argv.slice(2);
  const getArg = (key) => {
    const idx = argv.indexOf(key);
    if (idx === -1) return undefined;
    return argv[idx + 1];
  };

  const defaultPattern = "test";
  let pattern = getArg('--pattern');
  let fieldChoice = getArg('--fields');
  const autoYes = argv.includes('--yes');

  if (!pattern) {
    const input = (await ask(`Enter regex pattern to match user name/email (default: /${defaultPattern}/i): `)).trim();
    pattern = input || defaultPattern;
  }

  if (!fieldChoice) {
    fieldChoice = (await ask("Match against (1) name, (2) email, (3) both [default 3]: ")).trim() || "3";
  }

  const regex = new RegExp(pattern, "i");

  console.log("Connecting to DB...");
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  const { default: User } = await import(pathToFileURL(userModelPath).href);

  const query = fieldChoice === "1" ? { name: regex } : fieldChoice === "2" ? { email: regex } : { $or: [{ name: regex }, { email: regex }] };

  const matches = await User.find(query).limit(100).lean();
  const count = await User.countDocuments(query);

  console.log(`Found ${count} matching users. Showing up to 100:`);
  matches.forEach((u, i) => console.log(`${i + 1}. ${u.name} <${u.email}> (id: ${u._id})`));

  if (count === 0) {
    console.log("No users to delete. Exiting.");
    await mongoose.disconnect();
    rl.close();
    process.exit(0);
  }

  let confirm = 'no';
  if (autoYes) {
    confirm = 'yes';
  } else {
    confirm = (await ask("Type 'yes' to DELETE these users permanently: ")).trim();
  }
  if (confirm !== "yes") {
    console.log("Aborted — no changes made.");
    await mongoose.disconnect();
    rl.close();
    process.exit(0);
  }

  // Delete
  const delResult = await User.deleteMany(query);
  console.log(`Deleted ${delResult.deletedCount} users.`);

  await mongoose.disconnect();
  rl.close();
  process.exit(0);
}

main().catch(async (err) => {
  console.error("Error:", err);
  try { await mongoose.disconnect(); } catch(e) {}
  rl.close();
  process.exit(1);
});
