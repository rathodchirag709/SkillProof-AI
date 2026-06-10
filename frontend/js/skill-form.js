function setupSkillForm() {
  const form = document.querySelector("[data-skill-form]");
  const status = document.querySelector("[data-skill-form-status]");

  if (!form || !status) {
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (form.skill.value.trim().length < 2) {
      showStatus(status, "Skill name must be at least 2 characters.", true);
      return;
    }

    if (!form.level.value) {
      showStatus(status, "Please select a skill level.", true);
      return;
    }

    try {
      await window.skillproofApiRequest("/skills", {
        method: "POST",
        headers: window.skillproofGetAuthHeaders(),
        body: JSON.stringify({
          name: form.skill.value.trim(),
          proofLink: form.proofLink.value.trim(),
          level: form.level.value,
        }),
      });

      showStatus(status, "Skill saved. Opening skills page...", false);
      window.setTimeout(() => {
        window.location.href = "dashboard-skills.html";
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
  document.addEventListener("DOMContentLoaded", setupSkillForm);
} else {
  setupSkillForm();
}
