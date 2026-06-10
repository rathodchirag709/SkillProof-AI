function setupDashboardProjects() {
  const list = document.querySelector("[data-project-list]");
  const message = document.querySelector("[data-projects-message]");

  if (!list || !window.skillproofApiRequest) {
    return;
  }

  loadProjects(list, message);

  list.addEventListener("click", async (event) => {
    const deleteButton = event.target.closest("[data-project-delete]");

    if (!deleteButton) {
      return;
    }

    const projectId = deleteButton.dataset.projectDelete;
    const projectTitle = deleteButton.dataset.projectTitle || "this project";
    const shouldDelete = window.confirm(`Remove ${projectTitle}?`);

    if (!shouldDelete) {
      return;
    }

    await deleteProject(projectId, list, message);
  });
}

async function loadProjects(list, message) {
  setProjectMessage(message, "Loading projects...");

  try {
    const data = await window.skillproofApiRequest("/projects/my", {
      headers: window.skillproofGetAuthHeaders(),
    });
    const projects = data.data.projects || [];

    updateProjectStats(projects);
    renderProjects(list, projects);
    renderProjectImprovements(projects);
    setProjectMessage(message, "Projects updated from backend.");
  } catch (error) {
    setProjectMessage(message, error.message);
  }
}

async function deleteProject(projectId, list, message) {
  setProjectMessage(message, "Removing project...");

  try {
    await window.skillproofApiRequest(`/projects/${projectId}`, {
      method: "DELETE",
      headers: window.skillproofGetAuthHeaders(),
    });

    await loadProjects(list, message);
    setProjectMessage(message, "Project removed.");
  } catch (error) {
    setProjectMessage(message, error.message);
  }
}

function updateProjectStats(projects) {
  const total = projects.length;
  const verified = projects.filter((project) => Boolean(project.githubLink)).length;
  const live = projects.filter((project) => Boolean(project.liveLink)).length;
  const score = total ? Math.min(60 + verified * 8 + live * 6, 100) : 0;

  setText("[data-project-total]", String(total).padStart(2, "0"));
  setText("[data-project-verified]", String(verified).padStart(2, "0"));
  setText("[data-project-live]", String(live).padStart(2, "0"));
  setText("[data-project-score]", `${score}%`);
}

function renderProjects(list, projects) {
  if (!projects.length) {
    list.innerHTML = "<li>No projects added yet. Add your first project proof.</li>";
    return;
  }

  list.innerHTML = projects
    .map((project) => {
      const techStack = project.techStack?.length
        ? project.techStack.map((tech) => `<span>${escapeHtml(tech)}</span>`).join("")
        : "<span>No tech stack</span>";
      const liveLink = project.liveLink
        ? `<a href="${escapeAttribute(project.liveLink)}" target="_blank" rel="noreferrer">Live Demo</a>`
        : "<span>Live demo pending</span>";

      return `
        <li class="project-card">
          <div class="project-card-main">
            <strong>${escapeHtml(project.title)}</strong>
            <p>${escapeHtml(project.description)}</p>
            <div class="project-tech-stack">${techStack}</div>
          </div>
          <div class="project-card-actions">
            <a href="${escapeAttribute(project.githubLink)}" target="_blank" rel="noreferrer">GitHub</a>
            ${liveLink}
            <button
              class="danger-button"
              type="button"
              data-project-delete="${escapeAttribute(project._id)}"
              data-project-title="${escapeAttribute(project.title)}"
            >
              Remove
            </button>
          </div>
        </li>
      `;
    })
    .join("");
}

function renderProjectImprovements(projects) {
  const list = document.querySelector("[data-project-improvements]");

  if (!list) {
    return;
  }

  if (!projects.length) {
    list.innerHTML = "<li>Add one project with GitHub and live links.</li>";
    return;
  }

  const improvements = [];

  projects.forEach((project) => {
    if (!project.liveLink) {
      improvements.push(`Add live demo link for ${project.title}`);
    }

    if (!project.techStack?.length) {
      improvements.push(`Add tech stack for ${project.title}`);
    }

    if (project.description.length < 40) {
      improvements.push(`Explain impact better in ${project.title}`);
    }
  });

  if (!improvements.length) {
    improvements.push("All projects have strong proof links.");
  }

  list.innerHTML = improvements
    .slice(0, 4)
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");
}

function setProjectMessage(message, value) {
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
  document.addEventListener("DOMContentLoaded", setupDashboardProjects);
} else {
  setupDashboardProjects();
}
