const DASHBOARD_API_BASE_URL = "http://127.0.0.1:5000/api";

async function setupDashboardAuth() {
  const token = localStorage.getItem("skillproofToken");
  const requiredRole = document.body.dataset.requiredRole;

  if (!token) {
    redirectToLogin();
    return;
  }

  try {
    const response = await fetch(`${DASHBOARD_API_BASE_URL}/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Session expired");
    }

    const user = data.data.user;

    if (!isAllowedRole(user, requiredRole)) {
      redirectToRole(user.role);
      return;
    }

    updateUserDisplay(user);
    setupLogout();
  } catch (error) {
    localStorage.removeItem("skillproofToken");
    localStorage.removeItem("skillproofUser");
    redirectToLogin();
  }
}

function updateUserDisplay(user) {
  document.querySelectorAll("[data-dashboard-user]").forEach((item) => {
    item.textContent = user.name || user.email;
  });
}

function setupLogout() {
  document.querySelectorAll("[data-logout-button]").forEach((button) => {
    button.addEventListener("click", () => {
      localStorage.removeItem("skillproofToken");
      localStorage.removeItem("skillproofUser");
      window.location.href = "login.html";
    });
  });
}

function isAllowedRole(user, requiredRole) {
  if (!requiredRole) {
    return true;
  }

  return user.role === requiredRole;
}

function redirectToRole(role) {
  if (role === "recruiter") {
    window.location.href = "recruiter-dashboard.html";
    return;
  }

  if (role === "student") {
    window.location.href = "student-dashboard.html";
    return;
  }

  redirectToLogin();
}

function redirectToLogin() {
  window.location.href = "login.html";
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupDashboardAuth);
} else {
  setupDashboardAuth();
}
