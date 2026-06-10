function setupRecruiterList() {
  if (!isRecruiterSessionReady()) {
    document.addEventListener("skillproof:recruiter-ready", setupRecruiterList, {
      once: true,
    });
    return;
  }

  const container = document.querySelector("[data-list-container]");
  const status = document.querySelector("[data-list-status]");

  if (!container) {
    return;
  }

  const listType = container.dataset.listType || "saved";
  const storageKey = listType === "compare" ? "skillproofCompareCandidates" : "skillproofSavedCandidates";

  renderCandidateList(container, status, storageKey, listType);

  container.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-item]");

    if (!removeButton) {
      return;
    }

    const candidateId = removeButton.dataset.candidateId;
    const candidateName = removeButton.dataset.candidateName || "Candidate";
    const candidates = getStoredCandidates(storageKey).filter((candidate) => candidate.id !== candidateId);

    localStorage.setItem(storageKey, JSON.stringify(candidates));
    renderCandidateList(container, status, storageKey, listType);

    if (status) {
      status.textContent = `${candidateName} removed.`;
    }
  });
}

function isRecruiterSessionReady() {
  try {
    const user = JSON.parse(localStorage.getItem("skillproofUser"));
    return user?.role === "recruiter";
  } catch {
    return false;
  }
}

function renderCandidateList(container, status, storageKey, listType) {
  const candidates = getStoredCandidates(storageKey);

  if (!candidates.length) {
    container.innerHTML =
      listType === "compare"
        ? `<article class="compare-card"><h2>No candidates selected</h2><p>Add candidates from Search to compare.</p></article>`
        : `<li><span>No saved candidates yet.</span></li>`;

    if (status) {
      status.textContent = "Open Search page to add candidates.";
    }

    return;
  }

  container.innerHTML =
    listType === "compare"
      ? candidates.map(renderCompareCard).join("")
      : candidates.map(renderSavedItem).join("");

  if (status) {
    status.textContent = `${candidates.length} candidates loaded.`;
  }
}

function renderSavedItem(candidate) {
  const profileHref = `public-profile.html?candidate=${encodeURIComponent(candidate.id)}`;

  return `
    <li>
      <span>${escapeHtml(candidate.name)} - ${candidate.score}</span>
      <div class="recruiter-mini-actions">
        <a href="${profileHref}">View</a>
        <button
          type="button"
          data-remove-item
          data-candidate-id="${escapeAttribute(candidate.id)}"
          data-candidate-name="${escapeAttribute(candidate.name)}"
        >
          Remove
        </button>
      </div>
    </li>
  `;
}

function renderCompareCard(candidate) {
  const skills = candidate.skills?.length ? candidate.skills.slice(0, 4).join(", ") : "Skills pending";
  const profileHref = `public-profile.html?candidate=${encodeURIComponent(candidate.id)}`;

  return `
    <article class="compare-card">
      <h2>${escapeHtml(candidate.name)}</h2>
      <strong>${candidate.score}</strong>
      <ul class="recruiter-mini-list">
        <li>${escapeHtml(candidate.status)} profile</li>
        <li>${candidate.projectCount} projects</li>
        <li>${candidate.certificateCount} certificates</li>
        <li>${escapeHtml(skills)}</li>
      </ul>
      <a class="compare-profile-link" href="${profileHref}">View Profile</a>
      <button
        type="button"
        data-remove-item
        data-candidate-id="${escapeAttribute(candidate.id)}"
        data-candidate-name="${escapeAttribute(candidate.name)}"
      >
        Remove
      </button>
    </article>
  `;
}

function getStoredCandidates(storageKey) {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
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
  document.addEventListener("DOMContentLoaded", setupRecruiterList);
} else {
  setupRecruiterList();
}
