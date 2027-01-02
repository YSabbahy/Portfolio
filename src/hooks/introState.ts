import { prefersReducedMotion } from "./mediaFlags";

// Play the full-screen portrait intro on Home (including reloads, starting
// cleanly from the top), skipping only for reduced-motion or direct #hash links.
const isHome =
  window.location.pathname.replace(/\/$/, "") === import.meta.env.BASE_URL.replace(/\/$/, "");
const hasHash = window.location.hash.length > 1;

export const playIntro = !prefersReducedMotion && isHome && !hasHash;

// Matches the reference intro timeline (Portfolio_intro_fixed.zip).
export const INTRO_SCAN_START = 1.75;
export const INTRO_SCAN_DUR = 0.6;
export const INTRO_FLY_START = 2.2;
export const INTRO_FLY_DUR = 0.9;
export const INTRO_NAME_FADE_START = 2.0;
export const INTRO_NAME_FADE_DUR = 0.2;
export const INTRO_MS = 3500;
export const INTRO_LOAD_TIMEOUT_MS = 3500;
