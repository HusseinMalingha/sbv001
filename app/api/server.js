import express from "express";
import "dotenv/config";
import mongoose from "mongoose";
import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";
import morgan from "morgan";
import bcrypt from "bcrypt";
import { prisma } from "./db/index.js";
import passport from "passport";
import { initializePassport } from "./passportConfig.js";
import { Log } from "./models/Logs.js";

import { ensureAuthenticated } from "./middleware/auth.js";
import { logger } from "./utils/logger.js";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";

const app = express();
const router = express.Router();
const PORT = process.env.PORT || 5001;
const IS_PRODUCTION = process.env.NODE_ENV === "production";

// ==========================================
// 1. MIDDLEWARE CONFIGURATION
// ==========================================
app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "default-secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      dbName: "sbv001_db",
      collectionName: "sessions",
      ttl: 24 * 60 * 60, // 1 day in seconds
    }),
    cookie: {
      secure: IS_PRODUCTION,
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    },
  }),
);
app.set("trust proxy", 1); // Trust first proxy for secure cookies in production

app.use(morgan("dev"));

// Initialize Passport.js for authentication
initializePassport();
app.use(passport.initialize());
app.use(passport.session());

// ==========================================
// 2. API ROUTES
// ==========================================

app.get("/api/v1/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({
      status: "OK",
      message: "Server and databases are healthy",
    });
  } catch (error) {
    console.error("❌ Health check failure:", error);
    return res
      .status(503)
      .json({ status: "Error", message: "Database connection failed" });
  }
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/posts", postRoutes);

router.get("/api/v1/dashboard", (req, res) => {
  res.json({ message: `Welcome to your space, user` });
});

// ==========================================
// 4. SERVER INITIALIZATION FLOW
// ==========================================
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName: "sbv001_db" });
    console.log("🚀 Connected to MongoDB");

    await prisma.$connect();
    console.log("🐘 Connected to PostgreSQL via Prisma");

    app.listen(PORT, () => {
      if (IS_PRODUCTION) {
        logger.info(`⚡ Server running on port ${PORT}`);
      } else {
        logger.info(`⚡ Server running in development mode at http://localhost:${PORT}`);
      }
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
