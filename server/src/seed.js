import dotenv from "dotenv";
import { connectDB, disconnectDB } from "./config/db.js";
import { ensureSeedData } from "./data/schemesSeed.js";

dotenv.config();

async function runSeed() {
  try {
    await connectDB();
    await ensureSeedData({ forceReset: true });
    console.log("Database reset and seeded successfully.");
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
}

runSeed();
