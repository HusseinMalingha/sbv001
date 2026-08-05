import express from "express";
import bcrypt from "bcrypt";
import { prisma } from "../db/index.js";
import passport from "passport";
import { Log } from "../models/Logs.js";
import { ensureAuthenticated } from "../middleware/auth.js";
import { initializePassport } from "../passportConfig.js";

const router = express.Router();

// Register route
router.post("/register", async (req, res) => {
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
router.post("/login", (req, res, next) => {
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
router.post("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie("connect.sid", { path: "/" });
      return res.status(200).json({ message: "Logout successful" });
    });
  });
});

// Profile route (protected)
router.get("/profile", ensureAuthenticated, (req, res) => {
  // Security Optimization: Exclude password from HTTP response
  const { password: _, ...safeUser } = req.user;
  res.json({ user: safeUser });
});

export default router;
