function setupEditProfile() {
  const form = document.querySelector("[data-edit-profile-form]");
  const status = document.querySelector("[data-edit-profile-status]");
  const token = localStorage.getItem("skillproofToken");

  if (!form || !status) {
    return;
  }

  if (!token || !window.skillproofApiRequest) {
    return;
  }

  loadProfile(form, status);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (form.name.value.trim().length < 2) {
      showStatus(status, "Name must be at least 2 characters.", true);
      return;
    }

    if (form.bio.value.trim().length < 20) {
      showStatus(status, "Bio should be at least 20 characters.", true);
      return;
    }

    if (!form.email.value.trim().includes("@")) {
      showStatus(status, "Please enter a valid email.", true);
      return;
    }

    try {
      const data = await window.skillproofApiRequest("/users/me", {
        method: "PATCH",
        headers: window.skillproofGetAuthHeaders(),
        body: JSON.stringify({
          name: form.name.value.trim(),
          email: form.email.value.trim(),
          profile: {
            bio: form.bio.value.trim(),
            github: form.github.value.trim(),
            linkedin: form.linkedin.value.trim(),
            leetcode: form.leetcode.value.trim(),
            location: form.location.value.trim(),
          },
        }),
      });

      localStorage.setItem("skillproofUser", JSON.stringify(data.data.user));
      showStatus(status, "Profile updated.", false);
    } catch (error) {
      showStatus(status, error.message, true);
    }
  });
}

async function loadProfile(form, status) {
  showStatus(status, "Loading profile...", false);

  try {
    const data = await window.skillproofApiRequest("/users/me", {
      headers: window.skillproofGetAuthHeaders(),
    });
    const user = data.data.user;
    const profile = user.profile || {};

    form.name.value = user.name || "";
    form.email.value = user.email || "";
    form.bio.value = profile.bio || "";
    form.github.value = profile.github || "";
    form.linkedin.value = profile.linkedin || "";
    form.leetcode.value = profile.leetcode || "";
    form.location.value = profile.location || "";
    showStatus(status, "Profile loaded.", false);
  } catch (error) {
    showStatus(status, error.message, true);
  }
}

function showStatus(status, message, isError) {
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupEditProfile);
} else {
  setupEditProfile();
}
