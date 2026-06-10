import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    targetRole: {
      type: String,
      required: true,
      trim: true,
    },
    resumeUrl: {
      type: String,
      trim: true,
      default: "",
    },
    atsScore: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["uploaded", "analyzed"],
      default: "uploaded",
    },
  },
  {
    timestamps: true,
  }
);

export const Resume = mongoose.model("Resume", resumeSchema);
