import express from "express";
import "dotenv/config";
import mongoose from "mongoose";
import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";
import morgan from "morgan";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/index.js";
import passport from "passport";
import { initializePassport } from "./passportConfig.js";
import { Log } from "./models/Logs.js";

const app = express();
const router = express.Router();
const PORT = process.env.PORT || 5001;
const IS_PRODUCTION = process.env.NODE_ENV === "production";

// ==========================================
// 1. DATABASE SETUP (Prisma v7 + Postgres)
// ==========================================
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({
  adapter,
  log: ["query", "info", "warn", "error"],
});

// ==========================================
// 2. MIDDLEWARE CONFIGURATION
// ==========================================
app.use(express.json());
app.cors(cors({ origin: process.env.CLIENT_URL, credentials: true }));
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

// Authentication Guard Middleware
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  return res
    .status(401)
    .json({ message: "Unauthorized. Please log in first." });
}

// ==========================================
// 3. API ROUTES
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

// Register route
router.post("/api/v1/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User with this email already exists" });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = await prisma.user.create({
      data: { email, password: hashedPassword },
    });

    // Security Optimization: Exclude password from HTTP response
    const { password: _, ...safeUser } = newUser;

    return res
      .status(201)
      .json({ message: "User registered successfully", user: safeUser });
  } catch (error) {
    console.error("❌ Registration error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Login route
router.post("/api/v1/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      Log.create({
        userId: 0, // 0 can signify unauthenticated/guest attempts
        action: "LOGIN_ATTEMPT_FAILED",
        metadata: {
          ip: req.ip,
          userAgent: req.headers["user-agent"],
          status: "failed",
        },
      }).catch((err) => console.error("Meta-log write failed:", err));
      return res.status(401).json({ message: info.message || "Login failed" });
    }

    req.logIn(user, (err) => {
      if (err) return next(err);

      // Security Optimization: Exclude password from HTTP response
      const { password: _, ...safeUser } = user;

      try {
        Log.create({
          userId: user.id,
          action: "USER_LOGIN_SUCCESS",
          metadata: {
            ip: req.ip,
            userAgent: req.headers["user-agent"],
            status: "success",
          },
        });
      } catch (logError) {
        console.error("Failed to save authentication meta-log:", logError);
      }

      return res
        .status(200)
        .json({ message: "Login successful", user: safeUser });
    });
  })(req, res, next);
});

// Logout route
router.post("/api/v1/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie("connect.sid", { path: "/" });
      return res.status(200).json({ message: "Logout successful" });
    });
  });
});

router.get("/api/v1/profile", ensureAuthenticated, (req, res) => {
  // Security Optimization: Exclude password from HTTP response
  const { password: _, ...safeUser } = req.user;
  res.json({ user: safeUser });
});

router.get("/api/v1/dashboard", (req, res) => {
  res.json({ message: `Welcome to your space, user #${req.user.id}!` });
});

app.use(router);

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
      console.log(
        `⚡ Server running in ${IS_PRODUCTION ? "production" : "development"} mode at http://localhost:${PORT}`,
      );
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
