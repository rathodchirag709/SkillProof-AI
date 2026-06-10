const RECRUITER_AUTH_API_BASE_URL = "http://127.0.0.1:5000/api";

async function setupRecruiterAuth() {
  const token = localStorage.getItem("skillproofToken");

  if (!token) {
    redirectToLogin();
    return;
  }

  try {
    const response = await fetch(`${RECRUITER_AUTH_API_BASE_URL}/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Session expired");
    }

    const user = data.data.user;

    if (user.role !== "recruiter") {
      redirectToRole(user.role);
      return;
    }

    localStorage.setItem("skillproofUser", JSON.stringify(user));
    updateRecruiterDisplay(user);
    setupRecruiterLogout();
    document.dispatchEvent(
      new CustomEvent("skillproof:recruiter-ready", {
        detail: { user },
      })
    );
  } catch (error) {
    localStorage.removeItem("skillproofToken");
    localStorage.removeItem("skillproofUser");
    redirectToLogin();
  }
}

function updateRecruiterDisplay(user) {
  document.querySelectorAll("[data-recruiter-user]").forEach((item) => {
    item.textContent = user.name || user.email;
  });
}

function setupRecruiterLogout() {
  document.querySelectorAll("[data-logout-button]").forEach((button) => {
    button.addEventListener("click", () => {
      localStorage.removeItem("skillproofToken");
      localStorage.removeItem("skillproofUser");
      window.location.href = "login.html";
    });
  });
}

function redirectToRole(role) {
  if (role === "student") {
    window.location.href = "student-dashboard.html";
    return;
  }

  if (role === "recruiter") {
    window.location.href = "recruiter-dashboard.html";
    return;
  }

  redirectToLogin();
}

function redirectToLogin() {
  window.location.href = "login.html";
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupRecruiterAuth);
} else {
  setupRecruiterAuth();
}
