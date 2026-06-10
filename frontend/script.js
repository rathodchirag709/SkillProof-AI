import { setupButtons } from "./js/buttons.js";
import { setupFaq } from "./js/faq.js";
import { loadSections } from "./js/section-loader.js";
import { setupScoreBars } from "./js/score-bars.js";
import { setupScrollReveal } from "./js/scroll-reveal.js";

loadSections()
  .then(() => {
    setupButtons();
    setupFaq();
    setupScrollReveal();
    setupScoreBars();
  })
  .catch((error) => {
    console.error("Section loading error:", error);
  });
