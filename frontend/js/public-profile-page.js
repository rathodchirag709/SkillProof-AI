function setupPublicProfile() {
  const shareButton = document.querySelector("[data-share-profile]");
  const status = document.querySelector("[data-share-status]");

  setupShareButton(shareButton, status);
  loadPublicProfile();
}

function setupShareButton(shareButton, status) {
  if (!shareButton || !status) {
    return;
  }

  shareButton.addEventListener("click", async () => {
    const profileUrl = window.location.href;

    try {
      await navigator.clipboard.writeText(profileUrl);
      status.textContent = "Profile link copied.";
    } catch {
      status.textContent = "Profile link ready to share.";
    }
  });
}

async function loadPublicProfile() {
  const candidateId = new URLSearchParams(window.location.search).get("candidate");

  if (candidateId && window.skillproofApiRequest) {
    await loadCandidateProfile(candidateId);
    return;
  }

  const token = localStorage.getItem("skillproofToken");

  if (!token || !window.skillproofApiRequest) {
    return;
  }

  try {
    const authHeaders = window.skillproofGetAuthHeaders();
    const [userData, projectData, certificateData, skillData] = await Promise.all([
      window.skillproofApiRequest("/users/me", {
        headers: authHeaders,
      }),
      window.skillproofApiRequest("/projects/my", {
        headers: authHeaders,
      }),
      window.skillproofApiRequest("/certificates/my", {
        headers: authHeaders,
      }),
      window.skillproofApiRequest("/skills/my", {
        headers: authHeaders,
      }),
    ]);

    const user = userData.data.user;
    const projects = projectData.data.projects || [];
    const certificates = certificateData.data.certificates || [];
    const savedSkills = skillData.data.skills || [];
    const skillNames = mergeSkills(savedSkills, projects);
    const score = calculateProfileScore(projects, certificates, skillNames);

    renderProfileIntro(user);
    renderScore(score, projects, certificates, skillNames);
    renderSkills(skillNames);
    renderProjects(projects);
    renderCertificates(certificates);
    renderContact(user);
  } catch (error) {
    const status = document.querySelector("[data-share-status]");

    if (status) {
      status.textContent = error.message;
    }
  }
}

async function loadCandidateProfile(candidateId) {
  try {
    const data = await window.skillproofApiRequest(
      `/recruiter/candidates/${encodeURIComponent(candidateId)}`
    );
    const candidate = data.data.candidate;

    renderCandidateProfile(candidate);
  } catch (error) {
    const status = document.querySelector("[data-share-status]");

    if (status) {
      status.textContent = error.message;
    }
  }
}

function renderCandidateProfile(candidate) {
  const user = {
    name: candidate.name,
    email: candidate.email,
    profile: candidate.profile || {},
  };

  renderProfileIntro(user);
  renderScore(candidate.score, candidate.projects, candidate.certificates, candidate.skills);
  renderSkills(candidate.skills);
  renderProjects(candidate.projects);
  renderCertificates(candidate.certificates);
  renderContact(user);
}

function renderProfileIntro(user) {
  const profile = user.profile || {};
  const bio =
    profile.bio ||
    "Frontend learner focused on JavaScript, responsive UI, and building proof-driven projects.";

  setText("[data-profile-name]", user.name || "Student");
  setText("[data-profile-bio]", bio);
  setText("[data-profile-contact-heading]", `${user.name || "Student"} is ready for opportunities`);
  setText("[data-profile-contact-copy]", "Recruiters can review verified proof and contact this student.");

  document.title = `${user.name || "Student"} | SkillProof AI`;
}

function renderScore(score, projects, certificates, skillNames) {
  setText("[data-profile-score]", score);
  setText(
    "[data-profile-score-summary]",
    `${projects.length} projects, ${certificates.length} certificates, and ${skillNames.length} skills connected.`
  );
}

function renderSkills(skillNames) {
  const container = document.querySelector("[data-profile-skills]");

  if (!container) {
    return;
  }

  if (!skillNames.length) {
    container.innerHTML = "<span>No skills connected yet</span>";
    return;
  }

  container.innerHTML = skillNames
    .slice(0, 9)
    .map((skill) => `<span>${escapeHtml(skill)}</span>`)
    .join("");
}

function renderProjects(projects) {
  const container = document.querySelector("[data-profile-projects]");

  if (!container) {
    return;
  }

  if (!projects.length) {
    container.innerHTML = `
      <article class="profile-card">
        <h3>No projects yet</h3>
        <p>Add projects from the dashboard to show public proof.</p>
        <span>Proof pending</span>
      </article>
    `;
    return;
  }

  container.innerHTML = projects
    .slice(0, 6)
    .map((project) => {
      const techStack = project.techStack?.length ? project.techStack.join(", ") : "Tech stack pending";
      const links = buildProjectLinks(project);

      return `
        <article class="profile-card">
          <h3>${escapeHtml(project.title)}</h3>
          <p>${escapeHtml(project.description)}</p>
          <span>${escapeHtml(techStack)}</span>
          ${links}
        </article>
      `;
    })
    .join("");
}

function renderCertificates(certificates) {
  const container = document.querySelector("[data-profile-certificates]");

  if (!container) {
    return;
  }

  if (!certificates.length) {
    container.innerHTML = `
      <article class="profile-card">
        <h3>No certificates yet</h3>
        <p>Add certificates from the dashboard to show learning proof.</p>
        <span>Proof pending</span>
      </article>
    `;
    return;
  }

  container.innerHTML = certificates
    .slice(0, 6)
    .map((certificate) => {
      const verifyLink = certificate.verifyLink
        ? `<a class="profile-card-link" href="${escapeAttribute(
            certificate.verifyLink
          )}" target="_blank" rel="noreferrer">Verify</a>`
        : "";

      return `
        <article class="profile-card">
          <h3>${escapeHtml(certificate.title)}</h3>
          <p>Issued by ${escapeHtml(certificate.issuer)}</p>
          <span>${escapeHtml(certificate.status)}</span>
          ${verifyLink}
        </article>
      `;
    })
    .join("");
}

function renderContact(user) {
  const container = document.querySelector("[data-profile-links]");
  const profile = user.profile || {};

  if (!container) {
    return;
  }

  const links = [`<a href="mailto:${escapeAttribute(user.email)}">Email</a>`];

  if (profile.github) {
    links.push(`<a href="${escapeAttribute(profile.github)}" target="_blank" rel="noreferrer">GitHub</a>`);
  }

  if (profile.linkedin) {
    links.push(`<a href="${escapeAttribute(profile.linkedin)}" target="_blank" rel="noreferrer">LinkedIn</a>`);
  }

  if (profile.leetcode) {
    links.push(`<a href="${escapeAttribute(profile.leetcode)}" target="_blank" rel="noreferrer">LeetCode</a>`);
  }

  container.innerHTML = links.join("");
}

function buildProjectLinks(project) {
  const links = [];

  if (project.githubLink) {
    links.push(
      `<a class="profile-card-link" href="${escapeAttribute(
        project.githubLink
      )}" target="_blank" rel="noreferrer">GitHub</a>`
    );
  }

  if (project.liveLink) {
    links.push(
      `<a class="profile-card-link" href="${escapeAttribute(
        project.liveLink
      )}" target="_blank" rel="noreferrer">Live Demo</a>`
    );
  }

  return links.length ? `<div class="profile-card-links">${links.join("")}</div>` : "";
}

function mergeSkills(savedSkills, projects) {
  const manualSkills = savedSkills.map((skill) => skill.name);
  const projectSkills = projects.flatMap((project) => project.techStack || []);
  const skills = manualSkills.concat(projectSkills);

  return [...new Set(skills.map((skill) => skill.trim()).filter(Boolean))];
}

function calculateProfileScore(projects, certificates, skillNames) {
  const score = 50 + projects.length * 8 + certificates.length * 5 + skillNames.length * 3;

  return Math.min(score, 95);
}

function setText(selector, value) {
  const element = document.querySelector(selector);

  if (element) {
    element.textContent = value;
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

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("`", "&#096;");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupPublicProfile);
} else {
  setupPublicProfile();
}
