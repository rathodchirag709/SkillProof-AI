import { Certificate } from "../models/certificate.model.js";
import { Project } from "../models/project.model.js";
import { Skill } from "../models/skill.model.js";
import { User } from "../models/user.model.js";
import { sendResponse } from "../utils/sendResponse.js";

export async function getCandidates(req, res) {
  const { search = "", filter = "" } = req.query;
  const users = await User.find({ role: "student" }).select("-password").sort({
    createdAt: -1,
  });
  const candidates = await buildCandidates(users);
  const filteredCandidates = filterCandidates(candidates, search, filter);

  return sendResponse(res, 200, "Candidates fetched successfully", {
    candidates: filteredCandidates,
  });
}

export async function getCandidateById(req, res) {
  const user = await User.findOne({
    _id: req.params.id,
    role: "student",
  }).select("-password");

  if (!user) {
    return sendResponse(res, 404, "Candidate not found");
  }

  const [candidate] = await buildCandidates([user]);

  return sendResponse(res, 200, "Candidate fetched successfully", {
    candidate,
  });
}

async function buildCandidates(users) {
  return Promise.all(
    users.map(async (user) => {
      const [projects, certificates, skills] = await Promise.all([
        Project.find({ user: user._id }).sort({ createdAt: -1 }),
        Certificate.find({ user: user._id }).sort({ createdAt: -1 }),
        Skill.find({ user: user._id }).sort({ createdAt: -1 }),
      ]);
      const skillNames = mergeSkills(skills, projects);
      const score = calculateCandidateScore(projects, certificates, skillNames);
      const isVerified = projects.length > 0 && (certificates.length > 0 || skills.length > 0);

      return {
        id: user._id,
        name: user.name,
        email: user.email,
        bio: user.profile?.bio || "Student profile is building verified proof.",
        profile: user.profile || {},
        score,
        status: isVerified ? "verified" : "pending",
        skills: skillNames,
        projects,
        certificates,
        projectCount: projects.length,
        certificateCount: certificates.length,
      };
    })
  );
}

function filterCandidates(candidates, search, filter) {
  const query = search.trim().toLowerCase();
  const activeFilter = filter.trim().toLowerCase();

  return candidates.filter((candidate) => {
    const searchText = [
      candidate.name,
      candidate.bio,
      candidate.status,
      ...candidate.skills,
      ...candidate.projects.map((project) => project.title),
      ...candidate.certificates.map((certificate) => certificate.title),
    ]
      .join(" ")
      .toLowerCase();

    if (query && !searchText.includes(query)) {
      return false;
    }

    if (activeFilter === "verified") {
      return candidate.status === "verified";
    }

    if (activeFilter === "score 80+") {
      return candidate.score >= 80;
    }

    if (activeFilter && !searchText.includes(activeFilter)) {
      return false;
    }

    return true;
  });
}

function mergeSkills(skills, projects) {
  const manualSkills = skills.map((skill) => skill.name);
  const projectSkills = projects.flatMap((project) => project.techStack || []);
  const skillNames = manualSkills.concat(projectSkills);

  return [...new Set(skillNames.map((skill) => skill.trim()).filter(Boolean))];
}

function calculateCandidateScore(projects, certificates, skills) {
  const score = 50 + projects.length * 8 + certificates.length * 5 + skills.length * 3;

  return Math.min(score, 95);
}
