function setupDashboardActivity() {
  const resumeHistory = document.querySelector("[data-resume-history]");
  const message = document.querySelector("[data-activity-message]");
  const token = localStorage.getItem("skillproofToken");

  if (!resumeHistory || !token || !window.skillproofApiRequest) {
    return;
  }

  loadActivity(resumeHistory, message);

  resumeHistory.addEventListener("click", async (event) => {
    const deleteButton = event.target.closest("[data-resume-delete]");

    if (!deleteButton) {
      return;
    }

    const resumeName = deleteButton.dataset.resumeName || "this resume";
    const shouldDelete = window.confirm(`Remove ${resumeName}?`);

    if (!shouldDelete) {
      return;
    }

    await deleteResume(deleteButton.dataset.resumeDelete, resumeHistory, message);
  });
}

async function loadActivity(resumeHistory, message) {
  setActivityMessage(message, "Loading activity...");

  try {
    const authHeaders = window.skillproofGetAuthHeaders();
    const resumeData = await window.skillproofApiRequest("/resumes/my", {
      headers: authHeaders,
    });
    const resumes = resumeData.data.resumes || [];
    const latestResume = resumes[0];
    const aiData = latestResume
      ? await window
          .skillproofApiRequest("/ai/resume-analysis", {
            method: "POST",
            headers: authHeaders,
            body: JSON.stringify({ targetRole: latestResume.targetRole }),
          })
          .catch(() => null)
      : null;

    updateResumeAnalysis(latestResume, aiData?.data?.analysis || null);
    updateActivityList(resumes);
    renderResumeHistory(resumeHistory, resumes);
    setActivityMessage(message, "Activity updated from backend.");
  } catch (error) {
    setActivityMessage(message, error.message);
  }
}

async function deleteResume(resumeId, resumeHistory, message) {
  setActivityMessage(message, "Removing resume...");

  try {
    await window.skillproofApiRequest(`/resumes/${resumeId}`, {
      method: "DELETE",
      headers: window.skillproofGetAuthHeaders(),
    });

    await loadActivity(resumeHistory, message);
    setActivityMessage(message, "Resume removed.");
  } catch (error) {
    setActivityMessage(message, error.message);
  }
}

function updateResumeAnalysis(latestResume, analysis) {
  const score = latestResume ? analysis?.atsScore || latestResume.atsScore || 70 : "--";
  setText("[data-activity-resume-score]", score);

  const summary = document.querySelector("[data-activity-resume-summary]");

  if (!summary) {
    return;
  }

  if (!latestResume) {
    summary.textContent = "Upload a resume to get ATS score and AI analysis.";
    return;
  }

  const missingSkills = analysis?.missingSkills || [];

  if (missingSkills.length) {
    summary.textContent = `${latestResume.fileName} is ready for ${latestResume.targetRole}. Improve ${missingSkills.join(
      ", "
    )} for better recruiter match.`;
    return;
  }

  summary.textContent = `${latestResume.fileName} is saved for ${latestResume.targetRole}.`;
}

function updateActivityList(resumes) {
  const list = document.querySelector("[data-activity-updates]");

  if (!list) {
    return;
  }

  const items = [];
  const latestResume = resumes[0];

  if (latestResume) {
    items.push(`Latest resume uploaded: ${latestResume.fileName}`);
    items.push(`Target role selected: ${latestResume.targetRole}`);
    items.push(`Resume status: ${latestResume.status}`);
  } else {
    items.push("No resume uploaded yet");
  }

  items.push("AI suggestions are ready from backend routes");

  list.innerHTML = items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderResumeHistory(container, resumes) {
  if (!resumes.length) {
    container.innerHTML = `
      <div class="activity-resume-card">
        <p>No resumes saved yet.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = resumes
    .map(
      (resume) => `
        <div class="activity-resume-card">
          <div>
            <strong>${escapeHtml(resume.fileName)}</strong>
            <p>${escapeHtml(resume.targetRole)} - ${escapeHtml(resume.status)}</p>
          </div>
          <button
            type="button"
            data-resume-delete="${escapeAttribute(resume._id)}"
            data-resume-name="${escapeAttribute(resume.fileName)}"
          >
            Remove
          </button>
        </div>
      `
    )
    .join("");
}

function setActivityMessage(message, value) {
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
  document.addEventListener("DOMContentLoaded", setupDashboardActivity);
} else {
  setupDashboardActivity();
}
