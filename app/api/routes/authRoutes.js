import express from "express";
import bcrypt from "bcrypt";
import { prisma } from "../db/index.js";
import passport from "passport";
import { Log } from "../models/Logs.js";
import { ensureAuthenticated } from "../middleware/auth.js";
import {
  sendErrorResponse,
  sendSuccessResponse,
  sendUnauthorizedResponse,
} from "../utils/responseHandler.js";

const router = express.Router();

// Register route
router.post("/register", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return sendErrorResponse(res, "Email and password are required", 400, "VALIDATION_ERROR");
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return sendErrorResponse(res, "User with this email already exists", 400, "VALIDATION_ERROR");
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = await prisma.user.create({
      data: { email, password: hashedPassword },
    });

    // Security Optimization: Exclude password from HTTP response
    const { password: _, ...safeUser } = newUser;

    return sendSuccessResponse(res, safeUser, "User registered successfully", 201);
  } catch (error) {
    next(error);
  }
});

// Login route
router.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      Log.create({
        userId: 0,
        action: "LOGIN_ATTEMPT_FAILED",
        metadata: {
          ip: req.ip,
          userAgent: req.headers["user-agent"],
          status: "failed",
        },
      }).catch((err) => console.error("Meta-log write failed:", err));
      return sendUnauthorizedResponse(res, info.message || "Login failed");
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

      return sendSuccessResponse(res, safeUser, "Login successful");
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
      return sendSuccessResponse(res, null, "Logout successful");
    });
  });
});

// Profile route (protected)
router.get("/profile", ensureAuthenticated, (req, res) => {
  const { password: _, ...safeUser } = req.user;
  return sendSuccessResponse(res, safeUser, "Profile retrieved successfully");
});

export default router;
