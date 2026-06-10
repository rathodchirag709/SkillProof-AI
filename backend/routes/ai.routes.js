import express from "express";
import {
  analyzeResume,
  detectSkillGap,
  generateRecruiterSummary,
} from "../controllers/ai.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/resume-analysis", protect, analyzeResume);
router.post("/skill-gap", protect, detectSkillGap);
router.post("/recruiter-summary", protect, generateRecruiterSummary);

export default router;
