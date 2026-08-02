import mongoose from "mongoose";

const LogSchema = new mongoose.Schema({
  userId: { type: Number, required: true, index: true },
  action: { type: String, required: true },
  metadata: {
    ip: String,
    userAgent: String,
    deviceType: String,
    status: { type: String, enum: ["success", "failed"], default: "success" },
  },
  timestamp: { type: Date, default: Date.now },
});

export const Log = mongoose.model("Log", LogSchema);
