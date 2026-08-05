import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  description: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export const Category = mongoose.model("Category", CategorySchema);