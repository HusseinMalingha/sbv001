import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";
import { prisma } from "./db/index.js";
import { logger } from "./utils/logger.js";

const PORT = process.env.PORT || 5001;

app.locals.prisma = prisma;
app.locals.logger = logger;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName: "sbv001_db" });
    console.log("🚀 Connected to MongoDB");

    await prisma.$connect();
    console.log("🐘 Connected to PostgreSQL via Prisma");

    app.listen(PORT, () => {
      logger.info(`⚡ Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Critical system startup failure:", error);
    process.exit(1);
  }
}

startServer();

// ==========================================
// 5. GRACEFUL SHUTDOWN HANDLER
// ==========================================
async function gracefulShutdown(signal) {
  console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);

  const forceExitTimeout = setTimeout(() => {
    console.error("❌ Shutdown timed out. Forcefully terminating process.");
    process.exit(1);
  }, 10000);

  try {
    console.log("🔌 Closing PostgreSQL connection via Prisma...");
    await prisma.$disconnect();
    console.log("✅ PostgreSQL disconnected cleanly.");

    console.log("🔌 Closing MongoDB connection via Mongoose...");
    await mongoose.connection.close();
    console.log("✅ MongoDB disconnected cleanly.");

    clearTimeout(forceExitTimeout);
    console.log("🎉 System shutdown complete. Goodbye!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during database disconnection loop:", error);
    clearTimeout(forceExitTimeout);
    process.exit(1);
  }
}

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
