import { prefersReducedMotion } from "./mediaFlags";

// Play the full-screen portrait intro once per browser session on Home so
// returning visitors and page reloads go straight to the hero.
const isHome =
  window.location.pathname.replace(/\/$/, "") === import.meta.env.BASE_URL.replace(/\/$/, "");
let seenIntro = false;
try {
  seenIntro = sessionStorage.getItem("portfolioIntroSeen") === "1";
} catch {
  /* storage blocked — fall back to playing once on mount */
}

export const playIntro = !prefersReducedMotion && isHome && !seenIntro;
export const INTRO_MS = 2400;
