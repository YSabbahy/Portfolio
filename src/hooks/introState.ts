import { prefersReducedMotion } from "./mediaFlags";

// Play the full-screen portrait intro once per browser session on Home so
// returning visitors, reloads, and deep-linked #hash jumps go straight to content.
const isHome =
  window.location.pathname.replace(/\/$/, "") === import.meta.env.BASE_URL.replace(/\/$/, "");
const hasHash = window.location.hash.length > 1;
let seenIntro = false;
try {
  seenIntro = sessionStorage.getItem("portfolioIntroSeen") === "1";
} catch {
  /* storage blocked — fall back to playing once on mount */
}

export const playIntro = !prefersReducedMotion && isHome && !hasHash && !seenIntro;

// Single source of truth for the intro timeline (seconds, except INTRO_MS).
export const INTRO_SCAN_START = 1.05;
export const INTRO_SCAN_DUR = 0.5;
export const INTRO_FLY_START = 1.6;
export const INTRO_FLY_DUR = 0.7;
export const INTRO_FADE_START = INTRO_FLY_START + INTRO_FLY_DUR; // 2.3s — portrait has landed
export const INTRO_FADE_DUR = 0.3;
export const INTRO_MS = Math.round((INTRO_FADE_START + INTRO_FADE_DUR) * 1000); // 2600ms
export const INTRO_LOAD_TIMEOUT_MS = 3500;

if (playIntro) {
  document.documentElement.classList.add("is-intro-playing");
}
