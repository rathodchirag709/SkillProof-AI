import express from "express";
import {
  getCandidateById,
  getCandidates,
} from "../controllers/recruiter.controller.js";

const router = express.Router();

router.get("/candidates", getCandidates);
router.get("/candidates/:id", getCandidateById);

export default router;
