export function setupScoreBars() {
  const scoreSection = document.querySelector(".score-section");
  const scoreBars = document.querySelectorAll(".score-bar span[data-score-width]");

  if (!scoreSection || scoreBars.length === 0) {
    return;
  }

  function fillBars() {
    scoreBars.forEach((bar) => {
      bar.style.width = bar.dataset.scoreWidth;
    });
  }

  if (!("IntersectionObserver" in window)) {
    fillBars();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          fillBars();
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.35,
    }
  );

  observer.observe(scoreSection);
}
