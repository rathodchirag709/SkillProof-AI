function setupAiSuggestions() {
  const refreshButton = document.querySelector("[data-ai-refresh]");
  const status = document.querySelector("[data-ai-status]");
  const summary = document.querySelector("[data-ai-summary]");
  const atsScore = document.querySelector("[data-ats-score]");
  const atsMessage = document.querySelector("[data-ats-message]");
  const missingCount = document.querySelector("[data-missing-count]");
  const missingMessage = document.querySelector("[data-missing-message]");
  const careerMatch = document.querySelector("[data-career-match]");
  const careerMessage = document.querySelector("[data-career-message]");
  const resumeSuggestionList = document.querySelector("[data-resume-suggestions]");
  const roadmapList = document.querySelector("[data-roadmap-list]");
  const projectList = document.querySelector("[data-project-list]");

  if (!refreshButton || !status || !summary) {
    return;
  }

  refreshButton.addEventListener("click", refreshSuggestions);

  if (localStorage.getItem("skillproofToken")) {
    refreshSuggestions();
  }

  async function refreshSuggestions() {
    status.textContent = "Refreshing suggestions...";

    try {
      const [resumeData, gapData, summaryData] = await Promise.all([
        window.skillproofApiRequest("/ai/resume-analysis", {
          method: "POST",
          headers: window.skillproofGetAuthHeaders(),
          body: JSON.stringify({ targetRole: "Frontend Developer" }),
        }),
        window.skillproofApiRequest("/ai/skill-gap", {
          method: "POST",
          headers: window.skillproofGetAuthHeaders(),
          body: JSON.stringify({ goal: "Frontend Developer" }),
        }),
        window.skillproofApiRequest("/ai/recruiter-summary", {
          method: "POST",
          headers: window.skillproofGetAuthHeaders(),
          body: JSON.stringify({}),
        }),
      ]);

      updateResumeAnalysis(resumeData.data.analysis);
      updateSkillGap(gapData.data.analysis);
      summary.textContent = summaryData.data.summary;
      status.textContent = "AI suggestions refreshed.";
    } catch (error) {
      status.textContent = error.message;
    }
  }

  function updateResumeAnalysis(analysis) {
    if (atsScore) {
      atsScore.textContent = analysis.atsScore ?? "--";
    }

    if (atsMessage) {
      atsMessage.textContent = analysis.atsScore
        ? "Resume analysis is based on your uploaded resume and profile proof."
        : "Upload a resume to calculate your ATS score.";
    }

    if (resumeSuggestionList) {
      const suggestions = analysis.suggestions?.length
        ? analysis.suggestions
        : ["Upload your resume to get suggestions."];
      resumeSuggestionList.innerHTML = suggestions
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join("");
    }
  }

  function updateSkillGap(analysis) {
    if (missingCount) {
      missingCount.textContent = analysis.hasEnoughData === false
        ? "--"
        : String(analysis.missingSkills.length).padStart(2, "0");
    }

    if (missingMessage) {
      missingMessage.textContent = analysis.missingSkills?.length
        ? `${analysis.missingSkills.join(", ")} are recommended.`
        : "Add skills or projects to detect gaps.";
    }

    if (careerMatch) {
      careerMatch.textContent = analysis.hasEnoughData === false ? "Not ready" : analysis.goal;
    }

    if (careerMessage) {
      careerMessage.textContent =
        analysis.hasEnoughData === false
          ? "Add profile proof to generate a career match."
          : "Career match is based on your saved profile data.";
    }

    if (roadmapList) {
      roadmapList.innerHTML = analysis.roadmap
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join("");
    }

    if (projectList) {
      const projects = analysis.recommendedProjects?.length
        ? analysis.recommendedProjects
        : ["Add profile data first"];
      projectList.innerHTML = projects
        .map((item) => `<span>${escapeHtml(item)}</span>`)
        .join("");
    }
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
  document.addEventListener("DOMContentLoaded", setupAiSuggestions);
} else {
  setupAiSuggestions();
}
