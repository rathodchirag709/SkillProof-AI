import express from "express";
import {
  createSkill,
  deleteSkill,
  getMySkills,
} from "../controllers/skill.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", protect, createSkill);
router.get("/my", protect, getMySkills);
router.delete("/:id", protect, deleteSkill);

export default router;
