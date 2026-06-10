import { Project } from "../models/project.model.js";
import { sendResponse } from "../utils/sendResponse.js";

export async function createProject(req, res) {
  const { title, description, githubLink, liveLink, techStack } = req.body;

  if (!title || !description || !githubLink) {
    return sendResponse(res, 400, "Title, description, and GitHub link are required");
  }

  const project = await Project.create({
    user: req.user._id,
    title,
    description,
    githubLink,
    liveLink,
    techStack: normalizeTechStack(techStack),
  });

  return sendResponse(res, 201, "Project created successfully", {
    project,
  });
}

export async function getMyProjects(req, res) {
  const projects = await Project.find({ user: req.user._id }).sort({
    createdAt: -1,
  });

  return sendResponse(res, 200, "Projects fetched successfully", {
    projects,
  });
}

export async function getProjectById(req, res) {
  const project = await Project.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!project) {
    return sendResponse(res, 404, "Project not found");
  }

  return sendResponse(res, 200, "Project fetched successfully", {
    project,
  });
}

export async function deleteProject(req, res) {
  const project = await Project.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!project) {
    return sendResponse(res, 404, "Project not found");
  }

  return sendResponse(res, 200, "Project deleted successfully");
}

function normalizeTechStack(techStack) {
  if (Array.isArray(techStack)) {
    return techStack;
  }

  if (typeof techStack === "string") {
    return techStack
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}
