import express from "express";
import {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} from "../controllers/postController.js";
import { ensureAuthenticated } from "../middleware/auth.js";

const router = express.Router();

router.get("/", getPosts);
router.get("/:id", getPostById);
router.post("/", ensureAuthenticated, createPost);
router.put("/:id", ensureAuthenticated, updatePost);
router.delete("/:id", ensureAuthenticated, deletePost);

export default router;