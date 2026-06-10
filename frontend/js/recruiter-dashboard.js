function setupRecruiterDashboard() {
  if (!isRecruiterSessionReady()) {
    document.addEventListener("skillproof:recruiter-ready", setupRecruiterDashboard, {
      once: true,
    });
    return;
  }

  const searchInput = document.querySelector("[data-recruiter-search]");
  const searchButton = document.querySelector("[data-recruiter-search-button]");
  const status = document.querySelector("[data-recruiter-status]");
  const filterButtons = document.querySelectorAll("[data-recruiter-filter]");
  const results = document.querySelector("[data-candidate-results]");

  if (!status || !results || !window.skillproofApiRequest) {
    return;
  }

  loadCandidates(results, status);

  if (searchButton && searchInput) {
    searchButton.addEventListener("click", () => {
      loadCandidates(results, status, {
        search: searchInput.value.trim(),
      });
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      loadCandidates(results, status, {
        search: searchInput?.value.trim() || "",
        filter: button.textContent.trim(),
      });
    });
  });

  results.addEventListener("click", (event) => {
    const bookmarkButton = event.target.closest("[data-bookmark-candidate]");
    const compareButton = event.target.closest("[data-compare-candidate]");

    if (bookmarkButton) {
      const candidate = getCandidateFromButton(bookmarkButton);
      saveCandidate("skillproofSavedCandidates", candidate);
      bookmarkButton.textContent = "Saved";
      status.textContent = `${candidate.name} saved. Open Saved page to review.`;
      return;
    }

    if (compareButton) {
      const candidate = getCandidateFromButton(compareButton);
      saveCandidate("skillproofCompareCandidates", candidate);
      compareButton.textContent = "Added";
      status.textContent = `${candidate.name} added. Open Compare page to review.`;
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

async function loadCandidates(results, status, params = {}) {
  status.textContent = "Loading candidates...";

  try {
    const query = new URLSearchParams();

    if (params.search) {
      query.set("search", params.search);
    }

    if (params.filter) {
      query.set("filter", params.filter);
    }

    const path = query.toString()
      ? `/recruiter/candidates?${query.toString()}`
      : "/recruiter/candidates";
    const data = await window.skillproofApiRequest(path);
    const candidates = data.data.candidates || [];

    renderCandidates(results, candidates);
    status.textContent = candidates.length
      ? `${candidates.length} candidates found.`
      : "No candidates matched this search.";
  } catch (error) {
    status.textContent = error.message;
  }
}

function renderCandidates(results, candidates) {
  if (!candidates.length) {
    results.innerHTML = `
      <article class="recruiter-candidate-card">
        <div>
          <span class="candidate-badge pending">No Results</span>
          <h2>No candidates found</h2>
          <p>Try a different skill, score, or verification filter.</p>
        </div>
      </article>
    `;
    return;
  }

  const savedCandidates = getSavedCandidates("skillproofSavedCandidates");
  const compareCandidates = getSavedCandidates("skillproofCompareCandidates");

  results.innerHTML = candidates
    .map((candidate) => {
      const isSaved = savedCandidates.some((item) => item.id === candidate.id);
      const isCompared = compareCandidates.some((item) => item.id === candidate.id);
      const skillTags = candidate.skills.length
        ? candidate.skills.slice(0, 5).map((skill) => `<span>${escapeHtml(skill)}</span>`).join("")
        : "<span>Skills pending</span>";
      const badgeClass = candidate.status === "verified" ? "" : " pending";
      const profileHref = `public-profile.html?candidate=${encodeURIComponent(candidate.id)}`;

      return `
        <article class="recruiter-candidate-card">
          <div>
            <span class="candidate-badge${badgeClass}">${escapeHtml(candidate.status)}</span>
            <h2>${escapeHtml(candidate.name)}</h2>
            <p>${escapeHtml(candidate.bio)}</p>
            <div class="candidate-meta">
              <span>${candidate.projectCount} projects</span>
              <span>${candidate.certificateCount} certificates</span>
            </div>
            <div class="candidate-skills">
              ${skillTags}
            </div>
          </div>
          <div class="candidate-actions">
            <strong>${candidate.score}</strong>
            <a href="${profileHref}">View Profile</a>
            <button
              type="button"
              data-bookmark-candidate
              data-candidate='${escapeAttribute(JSON.stringify(toStoredCandidate(candidate)))}'
            >
              ${isSaved ? "Saved" : "Bookmark"}
            </button>
            <button
              type="button"
              data-compare-candidate
              data-candidate='${escapeAttribute(JSON.stringify(toStoredCandidate(candidate)))}'
            >
              ${isCompared ? "Added" : "Compare"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function getCandidateFromButton(button) {
  try {
    return JSON.parse(button.dataset.candidate);
  } catch {
    return {
      id: button.dataset.candidateId || button.dataset.candidateName,
      name: button.dataset.candidateName || "Candidate",
      score: 0,
      skills: [],
      projectCount: 0,
      certificateCount: 0,
      status: "pending",
    };
  }
}

function toStoredCandidate(candidate) {
  return {
    id: candidate.id,
    name: candidate.name,
    score: candidate.score,
    status: candidate.status,
    skills: candidate.skills,
    projectCount: candidate.projectCount,
    certificateCount: candidate.certificateCount,
  };
}

function saveCandidate(storageKey, candidate) {
  const candidates = getSavedCandidates(storageKey);
  const exists = candidates.some((item) => item.id === candidate.id);

  if (!exists) {
    candidates.push(candidate);
    localStorage.setItem(storageKey, JSON.stringify(candidates));
  }
}

function getSavedCandidates(storageKey) {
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
  document.addEventListener("DOMContentLoaded", setupRecruiterDashboard);
} else {
  setupRecruiterDashboard();
}
