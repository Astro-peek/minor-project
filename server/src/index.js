import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import { ensureSeedData } from "./data/schemesSeed.js";
import authRoutes from "./routes/authRoutes.js";
import schemeRoutes from "./routes/schemeRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import assistantRoutes from "./routes/assistantRoutes.js";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, service: "civicshield-mern-api", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/schemes", schemeRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/assistant", assistantRoutes);

app.use((err, _req, res, _next) => {
  const status = err.status || 400;
  res.status(status).json({ success: false, message: err.message || "Unexpected server error." });
});

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  const dbInfo = await connectDB();
  await ensureSeedData();
  app.listen(PORT, () => {
    console.log(`CivicShield MERN API running on http://localhost:${PORT} (${dbInfo.mode} DB)`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
