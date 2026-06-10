import { Resume } from "../models/resume.model.js";
import { sendResponse } from "../utils/sendResponse.js";

export async function createResume(req, res) {
  const { fileName, targetRole, resumeUrl } = req.body;

  if (!fileName || !targetRole) {
    return sendResponse(res, 400, "File name and target role are required");
  }

  const resume = await Resume.create({
    user: req.user._id,
    fileName,
    targetRole,
    resumeUrl,
  });

  return sendResponse(res, 201, "Resume saved successfully", {
    resume,
  });
}

export async function getMyResumes(req, res) {
  const resumes = await Resume.find({ user: req.user._id }).sort({
    createdAt: -1,
  });

  return sendResponse(res, 200, "Resumes fetched successfully", {
    resumes,
  });
}

export async function deleteResume(req, res) {
  const resume = await Resume.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!resume) {
    return sendResponse(res, 404, "Resume not found");
  }

  return sendResponse(res, 200, "Resume deleted successfully");
}
