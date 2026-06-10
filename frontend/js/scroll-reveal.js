export function setupScrollReveal() {
  const revealItems = document.querySelectorAll(
    "main section:not(.hero-section), .site-footer"
  );

  revealItems.forEach((item) => {
    item.classList.add("scroll-reveal");
  });

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => {
      item.classList.add("is-visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: "0px 0px -80px 0px",
      threshold: 0.12,
    }
  );

  revealItems.forEach((item) => {
    observer.observe(item);
  });
}
