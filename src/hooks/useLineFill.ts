import { useEffect, useRef } from "react";

// Fills the timeline line as the page scrolls, and lights each dot it reaches.
export function useLineFill() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const track = ref.current;
      if (!track) return;
      const { top, height } = track.getBoundingClientRect();
      // The tip of the line follows a point 70% down the screen.
      const filled = Math.max(0, Math.min(height, window.innerHeight * 0.7 - top));
      track.style.setProperty("--fill", String(height ? filled / height : 0));
      track.querySelectorAll<HTMLElement>(".journey-item").forEach((item) => {
        item.classList.toggle("is-passed", filled > 0 && filled >= item.offsetTop + 8);
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}
