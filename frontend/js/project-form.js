function setupProjectForm() {
  const form = document.querySelector("[data-project-form]");
  const status = document.querySelector("[data-project-form-status]");

  if (!form || !status) {
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (form.title.value.trim().length < 3) {
      showStatus(status, "Project title must be at least 3 characters.", true);
      return;
    }

    if (form.description.value.trim().length < 20) {
      showStatus(status, "Description should be at least 20 characters.", true);
      return;
    }

    if (!form.github.value.trim().startsWith("https://")) {
      showStatus(status, "Please enter a valid GitHub link.", true);
      return;
    }

    try {
      await window.skillproofApiRequest("/projects", {
        method: "POST",
        headers: window.skillproofGetAuthHeaders(),
        body: JSON.stringify({
          title: form.title.value.trim(),
          description: form.description.value.trim(),
          githubLink: form.github.value.trim(),
          liveLink: form.live.value.trim(),
          techStack: form.techStack.value.trim(),
        }),
      });

      showStatus(status, "Project saved. Opening projects page...", false);
      window.setTimeout(() => {
        window.location.href = "dashboard-projects.html";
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
  document.addEventListener("DOMContentLoaded", setupProjectForm);
} else {
  setupProjectForm();
}
