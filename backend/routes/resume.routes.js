import express from "express";
import {
  createResume,
  deleteResume,
  getMyResumes,
} from "../controllers/resume.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", protect, createResume);
router.get("/my", protect, getMyResumes);
router.delete("/:id", protect, deleteResume);

export default router;
