import Reveal from "./Reveal";
import { JOURNEY } from "../data/journey";
import { useLineFill } from "../hooks/useLineFill";

export default function Journey() {
  const trackRef = useLineFill();

  return (
    <section
      className="section-block px-6 md:px-16 max-w-7xl mx-auto relative z-10 py-14 sm:py-16 md:py-20"
      data-index="04"
      id="journey"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <Reveal className="lg:col-span-4 lg:sticky lg:top-28">
          <span className="section-eyebrow">Journey</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-3 leading-tight">
            How I got here.
          </h2>
          <p className="text-gray-400 mt-4 text-sm leading-relaxed max-w-sm">
            From raw HTML and layout fundamentals to full-stack storefronts, 3D WebGL, and this
            edge-backed portfolio.
          </p>
        </Reveal>
        <Reveal className="lg:col-span-8">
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
      </div>
    </section>
  );
}
