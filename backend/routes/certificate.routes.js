import express from "express";
import {
  createCertificate,
  deleteCertificate,
  getCertificateById,
  getMyCertificates,
} from "../controllers/certificate.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", protect, createCertificate);
router.get("/my", protect, getMyCertificates);
router.get("/:id", protect, getCertificateById);
router.delete("/:id", protect, deleteCertificate);

export default router;
