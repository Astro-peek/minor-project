import dns from "dns";
import mongoose from "mongoose";

let memoryServer = null;

export async function connectDB() {
  const mongoUri = (process.env.MONGO_URI || "mongodb://127.0.0.1:27017/civicshield").trim();
  const allowMemoryFallback = process.env.USE_MEMORY_FALLBACK !== "false";
  const isSrv = mongoUri.startsWith("mongodb+srv://");

  // On Windows, Node's c-ares resolver can default to 127.0.0.1 and fail SRV lookups with ECONNREFUSED.
  if (isSrv) {
    const currentDns = dns.getServers();
    if (currentDns.length === 0 || currentDns.every((ip) => ip === "127.0.0.1" || ip === "::1")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: isSrv ? 10000 : 2500,
    });
    console.log(`MongoDB connected: ${mongoUri}`);
    return { mode: "persistent", uri: mongoUri };
  } catch (err) {
    if (!allowMemoryFallback) {
      throw err;
    }

    console.warn(`Local MongoDB unreachable (${err.message}). Starting in-memory MongoDB for development...`);
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`In-memory MongoDB started: ${memUri}`);
    return { mode: "memory", uri: memUri };
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
