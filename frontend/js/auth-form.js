function setupAuthForm() {
  const form = document.querySelector("[data-auth-form]");
  const status = document.querySelector("[data-form-status]");

  if (!form || !status) {
    return;
  }

  const successMessage = form.dataset.successMessage || "Success";
  const redirectTo = form.dataset.redirectTo;
  const mode = form.dataset.authMode || "login";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = form.email.value.trim();
    const password = form.password.value.trim();

    if (!email.includes("@")) {
      showStatus(status, "Please enter a valid email.", true);
      return;
    }

    if (password.length < 6) {
      showStatus(status, "Password must be at least 6 characters.", true);
      return;
    }

    try {
      const payload = buildPayload(form, mode);
      const data = await window.skillproofApiRequest(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const nextPage = getRedirectForRole(data.data.user?.role, redirectTo);

      localStorage.setItem("skillproofToken", data.data.token);
      localStorage.setItem("skillproofUser", JSON.stringify(data.data.user));
      showStatus(status, successMessage, false);

      if (nextPage) {
        window.setTimeout(() => {
          window.location.href = nextPage;
        }, 700);
        return;
      }
    } catch (error) {
      showStatus(status, error.message, true);
      return;
    }

    form.reset();
  });
}

function buildPayload(form, mode) {
  if (mode === "register") {
    return {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      password: form.password.value.trim(),
      role: form.role.value,
    };
  }

  return {
    email: form.email.value.trim(),
    password: form.password.value.trim(),
  };
}

function getRedirectForRole(role, fallbackPage) {
  if (role === "recruiter") {
    return "recruiter-dashboard.html";
  }

  if (role === "student") {
    return "student-dashboard.html";
  }

  return fallbackPage;
}

function showStatus(status, message, isError) {
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupAuthForm);
} else {
  setupAuthForm();
}
