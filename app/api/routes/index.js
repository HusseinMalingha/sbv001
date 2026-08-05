import express from "express";
import authRoutes from "./authRoutes.js";
import postRoutes from "./postRoutes.js";
import statusRoutes from "./statusRoutes.js";
import { ensureAuthenticated } from "../middleware/auth.js";

const router = express.Router();

router.use(statusRoutes);
router.use("/auth", authRoutes);
router.use("/posts", postRoutes);

router.get("/dashboard", ensureAuthenticated, (req, res) => {
  res.json({ message: "Welcome to your space, user" });
});

export default router;
