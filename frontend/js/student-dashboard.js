function setupStudentDashboardOverview() {
  const message = document.querySelector("[data-dashboard-message]");
  const token = localStorage.getItem("skillproofToken");

  if (!token || !window.skillproofApiRequest) {
    return;
  }

  loadDashboardOverview(message);
}

async function loadDashboardOverview(message) {
  setDashboardMessage(message, "Loading dashboard data...");

  try {
    const authHeaders = window.skillproofGetAuthHeaders();
    const [projectData, certificateData, resumeData] = await Promise.all([
      window.skillproofApiRequest("/projects/my", {
        headers: authHeaders,
      }),
      window.skillproofApiRequest("/certificates/my", {
        headers: authHeaders,
      }),
      window.skillproofApiRequest("/resumes/my", {
        headers: authHeaders,
      }),
    ]);

    const projects = projectData.data.projects || [];
    const certificates = certificateData.data.certificates || [];
    const resumes = resumeData.data.resumes || [];
    const skills = collectSkills(projects);
    const completion = calculateCompletion(projects, certificates, resumes, skills);
    const score = calculateSkillProofScore(projects, certificates, resumes, skills);

    updateDashboardStats(score, completion, projects, certificates);
    updateTopSkills(skills);
    updateCompletionPanel(completion, projects, certificates, resumes, skills);
    updateResumePanel(resumes, null);
    updateRecentProjects(projects);
    updateActivity(projects, certificates, resumes);
    setDashboardMessage(message, "Dashboard updated from backend.");
    loadResumeAnalysis(resumes);
  } catch (error) {
    setDashboardMessage(message, error.message);
  }
}

async function loadResumeAnalysis(resumes) {
  try {
    const aiData = await window.skillproofApiRequest("/ai/resume-analysis", {
      method: "POST",
      headers: window.skillproofGetAuthHeaders(),
      body: JSON.stringify({ targetRole: "Frontend Developer" }),
    });

    updateResumePanel(resumes, aiData?.data?.analysis || null);
  } catch {
    updateResumePanel(resumes, null);
  }
}

function updateDashboardStats(score, completion, projects, certificates) {
  setText("[data-score-stat]", score);
  setText("[data-completion-stat]", `${completion}%`);
  setText("[data-project-count]", projects.length);
  setText("[data-certificate-count]", certificates.length);
}

function updateTopSkills(skills) {
  const skillList = document.querySelector("[data-dashboard-skills]");

  if (!skillList) {
    return;
  }

  if (!skills.length) {
    skillList.innerHTML = "<span>Add project tech stack to show skills</span>";
    return;
  }

  skillList.innerHTML = skills
    .slice(0, 6)
    .map((skill) => `<span>${escapeHtml(skill)}</span>`)
    .join("");
}

function updateCompletionPanel(completion, projects, certificates, resumes, skills) {
  setText("[data-completion-panel]", `${completion}%`);

  const track = document.querySelector("[data-completion-track]");
  const bar = document.querySelector("[data-completion-bar]");
  const list = document.querySelector("[data-completion-list]");

  if (track) {
    track.setAttribute("aria-label", `Profile completion ${completion} percent`);
  }

  if (bar) {
    bar.style.width = `${completion}%`;
  }

  if (!list) {
    return;
  }

  list.innerHTML = [
    projects.length
      ? `${projects.length} project proof item connected`
      : "Add your first project proof",
    certificates.length
      ? `${certificates.length} certificate proof item connected`
      : "Add certificate proof for stronger profile",
    resumes.length ? "Resume uploaded for AI analysis" : "Upload resume for AI analysis",
    skills.length ? "Skills detected from project tech stack" : "Add tech stack to projects",
  ]
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");
}

function updateResumePanel(resumes, analysis) {
  const latestResume = resumes[0];
  const score = analysis?.atsScore || (latestResume ? 70 : "--");
  const missingSkills = analysis?.missingSkills || [];

  setText("[data-resume-score]", score);

  const summary = document.querySelector("[data-resume-summary]");

  if (!summary) {
    return;
  }

  if (!latestResume) {
    summary.textContent = "Upload a resume to get AI analysis and ATS guidance.";
    return;
  }

  if (missingSkills.length) {
    summary.textContent = `Latest resume: ${latestResume.fileName}. Improve ${missingSkills.join(
      ", "
    )} for better recruiter match.`;
    return;
  }

  summary.textContent = `Latest resume: ${latestResume.fileName}. AI analysis is ready.`;
}

function updateRecentProjects(projects) {
  const list = document.querySelector("[data-recent-projects]");

  if (!list) {
    return;
  }

  if (!projects.length) {
    list.innerHTML = "<li>No projects added yet</li>";
    return;
  }

  list.innerHTML = projects
    .slice(0, 3)
    .map((project) => {
      const status = project.githubLink ? "GitHub linked" : "proof pending";
      return `<li>${escapeHtml(project.title)} - ${status}</li>`;
    })
    .join("");
}

function updateActivity(projects, certificates, resumes) {
  const list = document.querySelector("[data-dashboard-activity]");

  if (!list) {
    return;
  }

  const items = [];

  if (resumes[0]) {
    items.push(`Resume uploaded: ${resumes[0].fileName}`);
  }

  if (projects[0]) {
    items.push(`Project added: ${projects[0].title}`);
  }

  if (certificates[0]) {
    items.push(`Certificate added: ${certificates[0].title}`);
  }

  if (!items.length) {
    items.push("No activity yet. Add a project or upload resume.");
  }

  list.innerHTML = items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function collectSkills(projects) {
  const skills = projects.flatMap((project) => normalizeSkillList(project.techStack));
  return [...new Set(skills.map((skill) => skill.trim()).filter(Boolean))];
}

function normalizeSkillList(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string") {
    return value.split(",");
  }

  return [];
}

function calculateCompletion(projects, certificates, resumes, skills) {
  let completion = 35;

  if (projects.length) {
    completion += 25;
  }

  if (certificates.length) {
    completion += 15;
  }

  if (resumes.length) {
    completion += 15;
  }

  if (skills.length) {
    completion += 10;
  }

  return Math.min(completion, 100);
}

function calculateSkillProofScore(projects, certificates, resumes, skills) {
  const score =
    50 + projects.length * 6 + certificates.length * 5 + resumes.length * 4 + skills.length * 2;

  return Math.min(score, 95);
}

function setText(selector, value) {
  const element = document.querySelector(selector);

  if (element) {
    element.textContent = value;
  }
}

function setDashboardMessage(message, value) {
  if (message) {
    message.textContent = value;
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupStudentDashboardOverview);
} else {
  setupStudentDashboardOverview();
}
