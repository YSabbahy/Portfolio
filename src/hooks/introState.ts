import { prefersReducedMotion } from "./mediaFlags";

const isHome = window.location.pathname.replace(/\/$/, "") === import.meta.env.BASE_URL.replace(/\/$/, "");
export const playIntro = !prefersReducedMotion && isHome;
export const INTRO_MS = 3500;
