export function setupFaq() {
  const faqButtons = document.querySelectorAll(".faq-question");

  faqButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const faqItem = button.closest(".faq-item");
      const isOpen = faqItem.classList.toggle("is-open");

      button.setAttribute("aria-expanded", String(isOpen));
    });
  });
}
