import Decode from "./Decode";
import { useEffect, useRef } from "react";
import Reveal from "./Reveal";
import { JOURNEY } from "../data/journey";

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

export default function Journey() {
  const trackRef = useLineFill();

  return (
    <section
      className="section-block px-6 md:px-16 max-w-7xl mx-auto relative z-10 py-16 sm:py-20 md:py-28"
      data-index="04"
      id="journey"
    >
      <Reveal className="mb-4">
        <span className="section-eyebrow">Journey</span>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-3"><Decode text={"How I got here."} /></h2>
      </Reveal>
      <Reveal className="max-w-3xl">
        <div className="journey-track" ref={trackRef}>
          <span className="journey-fill" aria-hidden="true" />
        {JOURNEY.map((step) => (
          <div className="journey-item" key={step.phase}>
            <span className="journey-dot" aria-hidden="true" />
            <span className="journey-phase">{step.phase}</span>
            <h3 className="journey-title">{step.title}</h3>
            <p className="journey-desc">{step.desc}</p>
          </div>
        ))}
        </div>
      </Reveal>
    </section>
  );
}
