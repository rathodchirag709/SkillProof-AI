function setupCertificates() {
  const form = document.querySelector("[data-certificate-form]");
  const list = document.querySelector("[data-certificate-list]");
  const status = document.querySelector("[data-certificate-status]");

  if (!form || !list || !status) {
    return;
  }

  loadCertificates(list, status);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = form.title.value.trim();
    const issuer = form.issuer.value.trim();

    if (title.length < 3) {
      showStatus(status, "Certificate title must be at least 3 characters.", true);
      return;
    }

    if (issuer.length < 2) {
      showStatus(status, "Issuer name must be at least 2 characters.", true);
      return;
    }

    try {
      await window.skillproofApiRequest("/certificates", {
        method: "POST",
        headers: window.skillproofGetAuthHeaders(),
        body: JSON.stringify({
          title,
          issuer,
          verifyLink: form.verifyLink.value.trim(),
        }),
      });

      showStatus(status, "Certificate saved.", false);
      form.reset();
      loadCertificates(list, status);
    } catch (error) {
      showStatus(status, error.message, true);
    }
  });

  list.addEventListener("click", async (event) => {
    const deleteButton = event.target.closest("[data-delete-certificate]");

    if (!deleteButton) {
      return;
    }

    const certificateTitle = deleteButton.dataset.certificateTitle || "this certificate";
    const shouldDelete = window.confirm(`Remove ${certificateTitle}?`);

    if (!shouldDelete) {
      return;
    }

    try {
      await window.skillproofApiRequest(`/certificates/${deleteButton.dataset.deleteCertificate}`, {
        method: "DELETE",
        headers: window.skillproofGetAuthHeaders(),
      });

      showStatus(status, "Certificate removed.", false);
      loadCertificates(list, status);
    } catch (error) {
      showStatus(status, error.message, true);
    }
  });
}

async function loadCertificates(list, status) {
  try {
    const data = await window.skillproofApiRequest("/certificates/my", {
      headers: window.skillproofGetAuthHeaders(),
    });

    const certificates = data.data.certificates || [];

    updateCertificateStats(certificates);
    renderCertificates(list, certificates);
  } catch (error) {
    showStatus(status, error.message, true);
  }
}

function updateCertificateStats(certificates) {
  const total = certificates.length;
  const verified = certificates.filter((certificate) => certificate.status === "verified").length;
  const pending = total - verified;
  const proofScore = total ? Math.min(55 + verified * 15 + pending * 5, 100) : 0;

  setText("[data-certificate-total]", String(total).padStart(2, "0"));
  setText("[data-certificate-verified]", String(verified).padStart(2, "0"));
  setText("[data-certificate-pending]", String(pending).padStart(2, "0"));
  setText("[data-certificate-score]", `${proofScore}%`);
}

function renderCertificates(list, certificates) {
  if (!certificates.length) {
    list.innerHTML = `
      <div class="certificate-card">
        <p>No certificates added yet.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = certificates
    .map((certificate) => {
      const verifyLink = certificate.verifyLink
        ? `<a href="${escapeAttribute(certificate.verifyLink)}" target="_blank" rel="noreferrer">Verify</a>`
        : "<span>Proof link pending</span>";

      return `
        <div class="certificate-card">
          <div>
            <h3>${escapeHtml(certificate.title)}</h3>
            <p>Issued by ${escapeHtml(certificate.issuer)}</p>
          </div>
          <div class="certificate-actions">
            <span class="certificate-badge ${escapeAttribute(certificate.status)}">
              ${escapeHtml(certificate.status)}
            </span>
            ${verifyLink}
            <button
              type="button"
              data-delete-certificate="${escapeAttribute(certificate._id)}"
              data-certificate-title="${escapeAttribute(certificate.title)}"
            >
              Remove
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

function showStatus(status, message, isError) {
  status.textContent = message;
  status.classList.toggle("is-error", isError);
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

function setText(selector, value) {
  const element = document.querySelector(selector);

  if (element) {
    element.textContent = value;
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupCertificates);
} else {
  setupCertificates();
}
