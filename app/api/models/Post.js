import mongoose, { Schema } from "mongoose";

const PostSchema = new mongoose.Schema({
  title: { type: String, required: true, index: true },
  excerpt: { type: String, required: true },
  featuredImage: { type: String, required: true },
  body: { type: String, required: true },
  tags: { type: Array },
  category: {
    type: Schema.Types.ObjectId,
    ref: "Category",
    required: true,
    default: "undefined",
  },
  author: {
    type: Number,
    required: true,
    index: true,
  },
  createdAt: { type: Date, default: Date.now },
});

export const Post = mongoose.model("Post", PostSchema);