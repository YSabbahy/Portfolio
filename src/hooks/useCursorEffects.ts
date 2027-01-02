import { useEffect, useRef, type RefObject } from "react";

type CursorRefs = {
  dotRef: RefObject<HTMLDivElement | null>;
  ringRef: RefObject<HTMLDivElement | null>;
  labelRef: RefObject<HTMLSpanElement | null>;
};
import { prefersReducedMotion, supportsFineCursor } from "./mediaFlags";

const STATE_RULES = [
  { selector: ".project-card", state: "is-view", label: "View" },
  { selector: ".btn-magnetic", state: "is-button", label: "" },
  {
    selector:
      ".nav-link, .contact-link, .project-arrow, .mobile-link, .theme-swatch, .mode-btn, .mobile-menu-btn, .theme-toggle-btn, footer a",
    state: "is-link",
    label: "",
  },
];

const GENERIC_SELECTOR = "a, button, input, textarea";

/**
 * Drives the custom cursor dot + trailing ring, including per-element hover
 * states (view / button / link / generic hover). Implemented with a single
 * delegated `mouseover` listener on `document`, which reproduces
 * the original per-element listeners without needing a ref on every
 * interactive element across the page.
 */
export function useCursorEffects({ dotRef, ringRef, labelRef }: CursorRefs) {
  const posRef = useRef({ x: 0, y: 0, ringX: 0, ringY: 0 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring || !supportsFineCursor || prefersReducedMotion) return;

    document.body.classList.add("cursor-ready");

    posRef.current = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      ringX: window.innerWidth / 2,
      ringY: window.innerHeight / 2,
    };

    // Park the dot at the same starting point as the ring (it previously sat at
    // the top-left corner until the first mouse movement).
    dot.style.transform = `translate(${posRef.current.x}px, ${posRef.current.y}px) translate(-50%, -50%)`;

    const onPointerMove = (e: PointerEvent) => {
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      if (rafRef.current === null) rafRef.current = requestAnimationFrame(animateRing);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const animateRing = () => {
      const pos = posRef.current;
      pos.ringX += 0.18 * (pos.x - pos.ringX);
      pos.ringY += 0.18 * (pos.y - pos.ringY);
      ring.style.transform = `translate(${pos.ringX}px, ${pos.ringY}px) translate(-50%, -50%)`;
      const settled = Math.abs(pos.x - pos.ringX) < 0.1 && Math.abs(pos.y - pos.ringY) < 0.1;
      rafRef.current = settled ? null : requestAnimationFrame(animateRing);
    };
    rafRef.current = requestAnimationFrame(animateRing);

    const setState = (state: string | null, label: string) => {
      ring.classList.remove("is-hover", "is-view", "is-link", "is-button");
      if (state) ring.classList.add(state);
      if (labelRef.current) labelRef.current.textContent = label || "";
    };

    // Every hover re-derives the ring state from what is under the pointer,
    // including "nothing interactive" -> reset. The old version only reset when
    // leaving a button/link, so a stale "View"/hover ring could get stuck (e.g.
    // after the command palette opened over a hovered project card).
    const onMouseOver = (e: globalThis.MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      const rule = STATE_RULES.find(({ selector }) => target.closest(selector));
      if (rule) {
        setState(rule.state, rule.label);
      } else if (target.closest(GENERIC_SELECTOR)) {
        setState("is-hover", "");
      } else {
        setState(null, "");
      }
    };
    document.addEventListener("mouseover", onMouseOver);

    const onDocMouseLeave = () => {
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };
    const onDocMouseEnter = () => {
      dot.style.opacity = "1";
      ring.style.opacity = "1";
    };
    document.addEventListener("mouseleave", onDocMouseLeave);
    document.addEventListener("mouseenter", onDocMouseEnter);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseleave", onDocMouseLeave);
      document.removeEventListener("mouseenter", onDocMouseEnter);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      document.body.classList.remove("cursor-ready");
    };
  }, [dotRef, ringRef, labelRef]);
}
