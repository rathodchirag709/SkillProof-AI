import { Skill } from "../models/skill.model.js";
import { sendResponse } from "../utils/sendResponse.js";

export async function createSkill(req, res) {
  const { name, proofLink, level } = req.body;

  if (!name || !level) {
    return sendResponse(res, 400, "Skill name and level are required");
  }

  const skill = await Skill.create({
    user: req.user._id,
    name,
    proofLink,
    level,
  });

  return sendResponse(res, 201, "Skill created successfully", {
    skill,
  });
}

export async function getMySkills(req, res) {
  const skills = await Skill.find({ user: req.user._id }).sort({
    createdAt: -1,
  });

  return sendResponse(res, 200, "Skills fetched successfully", {
    skills,
  });
}

export async function deleteSkill(req, res) {
  const skill = await Skill.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!skill) {
    return sendResponse(res, 404, "Skill not found");
  }

  return sendResponse(res, 200, "Skill deleted successfully");
}
