import express from "express";
import {
  createProject,
  deleteProject,
  getMyProjects,
  getProjectById,
} from "../controllers/project.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", protect, createProject);
router.get("/my", protect, getMyProjects);
router.get("/:id", protect, getProjectById);
router.delete("/:id", protect, deleteProject);

export default router;
