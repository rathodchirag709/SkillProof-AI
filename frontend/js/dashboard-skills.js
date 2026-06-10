function setupDashboardSkills() {
  const savedSkillList = document.querySelector("[data-saved-skill-list]");
  const message = document.querySelector("[data-skills-message]");
  const token = localStorage.getItem("skillproofToken");

  if (!savedSkillList || !token || !window.skillproofApiRequest) {
    return;
  }

  loadSkills(savedSkillList, message);

  savedSkillList.addEventListener("click", async (event) => {
    const deleteButton = event.target.closest("[data-skill-delete]");

    if (!deleteButton) {
      return;
    }

    const skillName = deleteButton.dataset.skillName || "this skill";
    const shouldDelete = window.confirm(`Remove ${skillName}?`);

    if (!shouldDelete) {
      return;
    }

    await deleteSkill(deleteButton.dataset.skillDelete, savedSkillList, message);
  });
}

async function loadSkills(savedSkillList, message) {
  setSkillsMessage(message, "Loading skills...");

  try {
    const authHeaders = window.skillproofGetAuthHeaders();
    const [skillData, projectData] = await Promise.all([
      window.skillproofApiRequest("/skills/my", {
        headers: authHeaders,
      }),
      window.skillproofApiRequest("/projects/my", {
        headers: authHeaders,
      }),
    ]);

    const savedSkills = skillData.data.skills || [];
    const projects = projectData.data.projects || [];
    const projectSkills = collectProjectSkills(projects);
    const allSkillNames = mergeSkillNames(savedSkills, projectSkills);

    updateSkillStats(savedSkills, projectSkills, allSkillNames);
    renderSkillTags(allSkillNames);
    renderProofNeeds(savedSkills, projectSkills);
    renderRecommendations([]);
    renderSavedSkills(savedSkillList, savedSkills);
    setSkillsMessage(message, "Skills updated from backend.");
    loadSkillRecommendations();
  } catch (error) {
    setSkillsMessage(message, error.message);
  }
}

async function loadSkillRecommendations() {
  try {
    const gapData = await window.skillproofApiRequest("/ai/skill-gap", {
      method: "POST",
      headers: window.skillproofGetAuthHeaders(),
      body: JSON.stringify({ goal: "Frontend Developer" }),
    });

    renderRecommendations(gapData?.data?.analysis?.roadmap || []);
  } catch {
    renderRecommendations([]);
  }
}

async function deleteSkill(skillId, savedSkillList, message) {
  setSkillsMessage(message, "Removing skill...");

  try {
    await window.skillproofApiRequest(`/skills/${skillId}`, {
      method: "DELETE",
      headers: window.skillproofGetAuthHeaders(),
    });

    await loadSkills(savedSkillList, message);
    setSkillsMessage(message, "Skill removed.");
  } catch (error) {
    setSkillsMessage(message, error.message);
  }
}

function updateSkillStats(savedSkills, projectSkills, allSkillNames) {
  const verifiedNames = new Set(
    savedSkills
      .filter((skill) => Boolean(skill.proofLink))
      .map((skill) => skill.name)
      .concat(projectSkills)
      .map(normalizeSkillName)
      .filter(Boolean)
  );
  const verified = Math.min(verifiedNames.size, allSkillNames.length);
  const score = allSkillNames.length ? Math.min(55 + verified * 7, 100) : 0;

  setText("[data-skill-total]", String(allSkillNames.length).padStart(2, "0"));
  setText("[data-skill-verified]", String(verified).padStart(2, "0"));
  setText("[data-skill-category]", detectTopCategory(allSkillNames));
  setText("[data-skill-score]", `${score}%`);
}

function renderSkillTags(skillNames) {
  const tagList = document.querySelector("[data-skill-tags]");

  if (!tagList) {
    return;
  }

  if (!skillNames.length) {
    tagList.innerHTML = "<span>Add skills or project tech stack</span>";
    return;
  }

  tagList.innerHTML = skillNames
    .slice(0, 10)
    .map((skill) => `<span>${escapeHtml(skill)}</span>`)
    .join("");
}

function renderProofNeeds(savedSkills, projectSkills) {
  const list = document.querySelector("[data-skill-proof-list]");

  if (!list) {
    return;
  }

  const needsProof = savedSkills
    .filter((skill) => !skill.proofLink)
    .map((skill) => `${skill.name} needs a proof link`);

  if (!projectSkills.length) {
    needsProof.push("Add project tech stack for automatic proof");
  }

  if (!savedSkills.length) {
    needsProof.push("Add your first manual skill proof");
  }

  list.innerHTML = needsProof.length
    ? needsProof.slice(0, 4).map((item) => `<li>${escapeHtml(item)}</li>`).join("")
    : "<li>All saved skills have proof links.</li>";
}

function renderRecommendations(roadmap) {
  const list = document.querySelector("[data-skill-recommendations]");

  if (!list) {
    return;
  }

  const recommendations = roadmap.length
    ? roadmap
    : [
        "Build one project with API integration",
        "Add authentication practice",
        "Deploy a complete frontend project",
      ];

  list.innerHTML = recommendations.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderSavedSkills(container, savedSkills) {
  if (!savedSkills.length) {
    container.innerHTML = `
      <div class="skill-card">
        <p>No manual skills saved yet. Project tech stack still appears above.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = savedSkills
    .map((skill) => {
      const proofLink = skill.proofLink
        ? `<a href="${escapeAttribute(skill.proofLink)}" target="_blank" rel="noreferrer">Proof</a>`
        : "<span>Proof pending</span>";

      return `
        <div class="skill-card">
          <div>
            <strong>${escapeHtml(skill.name)}</strong>
            <p>${escapeHtml(skill.level)} - ${escapeHtml(skill.status)}</p>
          </div>
          <div class="skill-card-actions">
            ${proofLink}
            <button
              type="button"
              data-skill-delete="${escapeAttribute(skill._id)}"
              data-skill-name="${escapeAttribute(skill.name)}"
            >
              Remove
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

function collectProjectSkills(projects) {
  const skills = projects.flatMap((project) => normalizeSkillList(project.techStack));
  return [...new Set(skills.map((skill) => skill.trim()).filter(Boolean))];
}

function mergeSkillNames(savedSkills, projectSkills) {
  const skillNames = savedSkills.map((skill) => skill.name).concat(projectSkills);
  return [...new Set(skillNames.map((skill) => skill.trim()).filter(Boolean))];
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

function normalizeSkillName(value) {
  return String(value).trim().toLowerCase();
}

function detectTopCategory(skillNames) {
  const frontendSkills = ["html", "css", "javascript", "react", "ui", "responsive"];
  const backendSkills = ["node", "express", "mongodb", "api", "auth"];
  const lowerSkills = skillNames.map((skill) => skill.toLowerCase());
  const frontendScore = lowerSkills.filter((skill) =>
    frontendSkills.some((item) => skill.includes(item))
  ).length;
  const backendScore = lowerSkills.filter((skill) =>
    backendSkills.some((item) => skill.includes(item))
  ).length;

  if (backendScore > frontendScore) {
    return "API";
  }

  if (frontendScore > 0) {
    return "UI";
  }

  return "Core";
}

function setSkillsMessage(message, value) {
  if (message) {
    message.textContent = value;
  }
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
  document.addEventListener("DOMContentLoaded", setupDashboardSkills);
} else {
  setupDashboardSkills();
}
