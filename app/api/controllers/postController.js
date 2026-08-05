import { Post } from "../models/Post.js"
import { Category } from "../models/Category.js";

export const createPost = async (req, res) => {
    try{
        const { title, excerpt, featuredImage, body, tags, categoryId } = req.body;
        if (!title || !excerpt || !featuredImage || !body || !categoryId) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        // Check if the category exists
        const category = await Category.findById(categoryId);
        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }

        const newPost = new Post({
            title,
            excerpt,
            featuredImage,
            body,
            tags,
            category: categoryId
        });

        await newPost.save();
        res.status(201).json(newPost);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

export const getPosts = async (req, res) => {
    try {
        const posts = await Post.find().populate("category");
        if (!posts.length) return res.status(404).json({message: "No posts found"});
        res.status(200).json(posts);
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
};

export const getPostById = async (req, res)=> {
    try {
        const post = await Post.findById(req.params.id).populate("category");
        if (!post) return res.status(404).json({message: "Post not found"});
        res.status(200).json(post)
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
};

export const updatePost = async (req, res) => {
    try {
        const updatedPost = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedPost) return res.status(404).json({message: "Post not found"});
        res.status(200).json(updatedPost);
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
};

export const deletePost = async (req, res) => {
    try {
        const deletedPost = await Post.findByIdAndDelete(req.params.id);
        if (!deletedPost) return res.status(404).json({message: "Post not found"});
        res.status(200).json({ message: "Post deleted successfully" });
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
};
