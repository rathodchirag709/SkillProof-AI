import { Certificate } from "../models/certificate.model.js";
import { Project } from "../models/project.model.js";
import { Resume } from "../models/resume.model.js";
import { Skill } from "../models/skill.model.js";
import { generateJsonWithGemini } from "../services/gemini.service.js";
import { sendResponse } from "../utils/sendResponse.js";

export async function analyzeResume(req, res) {
  const { targetRole } = req.body;
  const context = await buildUserAIContext(req.user._id);

  if (!context.latestResume) {
    return sendResponse(res, 200, "Upload a resume before ATS analysis", {
      analysis: {
        atsScore: null,
        targetRole: targetRole || "Frontend Developer",
        missingSkills: [],
        suggestions: [
          "Upload your resume to calculate an ATS score",
          "Add skills and projects so AI can compare proof with your target role",
        ],
        hasEnoughData: false,
      },
      source: "insufficient-data",
    });
  }

  const fallback = buildResumeFallback(targetRole, context);
  const prompt = `
Analyze this student's resume/profile for the target role.

Target role: ${targetRole || context.latestResume?.targetRole || "Frontend Developer"}

Student context:
${JSON.stringify(context, null, 2)}

Return JSON with this shape:
{
  "atsScore": number,
  "targetRole": string,
  "missingSkills": string[],
  "suggestions": string[]
}
`;
  const result = await generateJsonWithGemini({
    prompt,
    fallback,
    schemaName: "resume-analysis",
  });

  return sendResponse(res, 200, "Resume analysis generated", {
    analysis: result.data,
    source: result.source,
  });
}

export async function detectSkillGap(req, res) {
  const { goal } = req.body;

  if (!goal) {
    return sendResponse(res, 400, "Goal is required");
  }

  const context = await buildUserAIContext(req.user._id);

  if (!hasProfileData(context)) {
    return sendResponse(res, 200, "Add profile data before skill gap analysis", {
      analysis: {
        goal,
        missingSkills: [],
        roadmap: [
          "Add your first skill with a proof link",
          "Add one project with GitHub or live demo proof",
          "Upload a resume for role-specific AI guidance",
        ],
        recommendedProjects: [],
        hasEnoughData: false,
      },
      source: "insufficient-data",
    });
  }

  const fallback = buildSkillGapFallback(goal);
  const prompt = `
Find the skill gap for this student's goal.

Goal: ${goal}

Student context:
${JSON.stringify(context, null, 2)}

Return JSON with this shape:
{
  "goal": string,
  "missingSkills": string[],
  "roadmap": string[],
  "recommendedProjects": string[]
}
`;
  const result = await generateJsonWithGemini({
    prompt,
    fallback,
    schemaName: "skill-gap",
  });

  return sendResponse(res, 200, "Skill gap analysis generated", {
    analysis: result.data,
    source: result.source,
  });
}

export async function generateRecruiterSummary(req, res) {
  const context = await buildUserAIContext(req.user._id);

  if (!hasProfileData(context)) {
    return sendResponse(res, 200, "Add profile data before recruiter summary", {
      summary:
        "Add skills, projects, certificates, or a resume to generate a recruiter-ready AI summary.",
      source: "insufficient-data",
    });
  }

  const fallback = {
    summary:
      "This student shows strong frontend fundamentals with verified projects, active learning, and improving resume proof.",
  };
  const prompt = `
Write a concise recruiter-facing summary for this student.

Student context:
${JSON.stringify(context, null, 2)}

Return JSON with this shape:
{
  "summary": string
}
`;
  const result = await generateJsonWithGemini({
    prompt,
    fallback,
    schemaName: "recruiter-summary",
  });

  return sendResponse(res, 200, "Recruiter summary generated", {
    summary: result.data.summary,
    source: result.source,
  });
}

async function buildUserAIContext(userId) {
  const [projects, certificates, skills, resumes] = await Promise.all([
    Project.find({ user: userId }).sort({ createdAt: -1 }).limit(8),
    Certificate.find({ user: userId }).sort({ createdAt: -1 }).limit(8),
    Skill.find({ user: userId }).sort({ createdAt: -1 }).limit(12),
    Resume.find({ user: userId }).sort({ createdAt: -1 }).limit(3),
  ]);

  return {
    projects: projects.map((project) => ({
      title: project.title,
      description: project.description,
      techStack: project.techStack,
      hasGithub: Boolean(project.githubLink),
      hasLiveLink: Boolean(project.liveLink),
    })),
    certificates: certificates.map((certificate) => ({
      title: certificate.title,
      issuer: certificate.issuer,
      status: certificate.status,
      hasVerifyLink: Boolean(certificate.verifyLink),
    })),
    skills: skills.map((skill) => ({
      name: skill.name,
      level: skill.level,
      hasProofLink: Boolean(skill.proofLink),
    })),
    latestResume: resumes[0]
      ? {
          fileName: resumes[0].fileName,
          targetRole: resumes[0].targetRole,
          status: resumes[0].status,
        }
      : null,
  };
}

function buildResumeFallback(targetRole, context) {
  return {
    atsScore: 82,
    targetRole: targetRole || context.latestResume?.targetRole || "Frontend Developer",
    missingSkills: ["TypeScript", "Testing", "Deployment"],
    suggestions: [
      "Add measurable results to project descriptions",
      "Mention tools used in each project clearly",
      "Add stronger keywords for the target role",
    ],
  };
}

function hasProfileData(context) {
  return Boolean(
    context.latestResume ||
      context.projects.length ||
      context.certificates.length ||
      context.skills.length
  );
}

function buildSkillGapFallback(goal) {
  return {
    goal,
    missingSkills: ["API integration", "Authentication", "Deployment"],
    roadmap: [
      "Strengthen JavaScript fundamentals",
      "Build one API-based project",
      "Learn authentication flow",
      "Deploy a full project",
    ],
    recommendedProjects: [
      "Student task tracker",
      "Resume analyzer UI",
      "Developer portfolio dashboard",
    ],
  };
}
