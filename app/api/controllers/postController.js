import { Post } from "../models/Post.js";
import { Category } from "../models/Category.js";
import {
  sendSuccessResponse,
  sendPaginatedSuccess,
  sendValidationErrorResponse,
  sendNotFoundResponse,
} from "../utils/responseHandler.js";

export const createPost = async (req, res, next) => {
  try {
    const { title, excerpt, featuredImage, body, tags, categoryId } = req.body;
    if (!title || !excerpt || !featuredImage || !body || !categoryId) {
      return sendValidationErrorResponse(res, "Missing required fields", "VALIDATION_ERROR");
    }

    const category = await Category.findById(categoryId);
    if (!category) {
      return sendNotFoundResponse(res, "Category not found", 404, "CATEGORY_NOT_FOUND");
    }

    const newPost = new Post({
      title,
      excerpt,
      featuredImage,
      body,
      tags,
      category: categoryId,
    });

    await newPost.save();
    return sendSuccessResponse(res, newPost, "Post created successfully", 201);
  } catch (error) {
    next(error);
  }
};

export const getPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find().populate("category").skip(skip).limit(limit);
    const total = await Post.countDocuments();

    return sendPaginatedSuccess(
      res,
      posts,
      { total, page, limit },
      "Posts retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

export const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate("category");
    if (!post) {
      return sendNotFoundResponse(res, "Post not found", 404, "POST_NOT_FOUND");
    }
    return sendSuccessResponse(res, post, "Post retrieved successfully");
  } catch (error) {
    next(error);
  }
};

export const updatePost = async (req, res, next) => {
  try {
    const updatedPost = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!updatedPost) {
      return sendNotFoundResponse(res, "Post not found", 404, "POST_NOT_FOUND");
    }
    return sendSuccessResponse(res, updatedPost, "Post updated successfully");
  } catch (error) {
    next(error);
  }
};

export const deletePost = async (req, res, next) => {
  try {
    const deletedPost = await Post.findByIdAndDelete(req.params.id);
    if (!deletedPost) {
      return sendNotFoundResponse(res, "Post not found", 404, "POST_NOT_FOUND");
    }
    return sendSuccessResponse(res, null, "Post deleted successfully");
  } catch (error) {
    next(error);
  }
};
