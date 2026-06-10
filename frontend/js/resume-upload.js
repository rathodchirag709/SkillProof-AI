function setupResumeUpload() {
  const form = document.querySelector("[data-resume-form]");
  const status = document.querySelector("[data-resume-status]");

  if (!form || !status) {
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.resume.files.length) {
      showStatus(status, "Please select a resume file.", true);
      return;
    }

    if (form.targetRole.value.trim().length < 3) {
      showStatus(status, "Target role must be at least 3 characters.", true);
      return;
    }

    try {
      await window.skillproofApiRequest("/resumes", {
        method: "POST",
        headers: window.skillproofGetAuthHeaders(),
        body: JSON.stringify({
          fileName: form.resume.files[0].name,
          targetRole: form.targetRole.value.trim(),
          resumeUrl: "",
        }),
      });

      showStatus(status, "Resume saved. Opening activity page...", false);
      window.setTimeout(() => {
        window.location.href = "dashboard-activity.html";
      }, 700);
    } catch (error) {
      showStatus(status, error.message, true);
    }
  });
}

function showStatus(status, message, isError) {
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupResumeUpload);
} else {
  setupResumeUpload();
}
