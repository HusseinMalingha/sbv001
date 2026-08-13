import { Post } from "../models/Post.js";
import { Category } from "../models/Category.js";
import { prisma } from "../db/index.js";
import {
  sendSuccessResponse,
  sendPaginatedSuccess,
  sendValidationErrorResponse,
  sendNotFoundResponse,
  sendForbiddenResponse,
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

    const authorId = Number(req.user.id);

    const newPost = new Post({
      title,
      excerpt,
      featuredImage,
      body,
      tags,
      category: categoryId,
      author: authorId,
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

    const enrichedPosts = await Promise.all(
      posts.map(async (post) => {
        const author = await prisma.user.findUnique({
          where: { id: post.author },
          select: { id: true, email: true, role: true, createdAt: true },
        });
        return {
          ...post.toObject(),
          author,
        };
      }),
    );

    return sendPaginatedSuccess(
      res,
      enrichedPosts,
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

    const author = await prisma.user.findUnique({
      where: { id: post.author },
      select: { id: true, email: true, role: true, createdAt: true },
    });

    return sendSuccessResponse(res, { ...post.toObject(), author }, "Post retrieved successfully");
  } catch (error) {
    next(error);
  }
};

export const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return sendNotFoundResponse(res, "Post not found", 404, "POST_NOT_FOUND");
    }

    const authorId = Number(req.user.id);
    const role = req.user.role;
    const canEdit = post.author === authorId || role === "ADMIN" || role === "EDITOR";
    if (!canEdit) {
      return sendForbiddenResponse(res, "You do not have permission to update this post");
    }

    Object.assign(post, req.body);
    const updatedPost = await post.save();
    return sendSuccessResponse(res, updatedPost, "Post updated successfully");
  } catch (error) {
    next(error);
  }
};

export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return sendNotFoundResponse(res, "Post not found", 404, "POST_NOT_FOUND");
    }

    const authorId = Number(req.user.id);
    const role = req.user.role;
    const canDelete = post.author === authorId || role === "ADMIN";
    if (!canDelete) {
      return sendForbiddenResponse(res, "You do not have permission to delete this post");
    }

    await post.deleteOne();
    return sendSuccessResponse(res, null, "Post deleted successfully");
  } catch (error) {
    next(error);
  }
};
