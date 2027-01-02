import Reveal from "./Reveal";

const STEPS = [
  { num: "01", title: "Understand", desc: "Get clear on what the interface actually needs to do before opening an editor." },
  { num: "02", title: "Plan", desc: "Sketch the structure — pages, states, what data drives what." },
  { num: "03", title: "Design", desc: "Work out the visual identity and interaction language for the project." },
  { num: "04", title: "Build", desc: "Componentize, wire up state, and make every link and interaction actually work." },
  { num: "05", title: "Refine", desc: "Pass over motion, spacing and edge cases until nothing feels unfinished." },
  { num: "06", title: "Test", desc: "Check it across devices and break it on purpose before calling it done." },
];

export default function Process() {
  return (
    <section
      className="section-block px-6 md:px-16 max-w-7xl mx-auto relative z-10 py-14 sm:py-16 md:py-20"
      data-index="05"
      id="process"
    >
      <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-2">
        <div>
          <span className="section-eyebrow">Process</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-3">
            How I work.
          </h2>
        </div>
        <p className="text-gray-400 text-sm max-w-md">
          Not a formal methodology — just the six tight passes that turn a rough brief into a shipped interface.
        </p>
      </Reveal>
      <Reveal className="process-grid">
        {STEPS.map((step) => (
          <div className="process-step" key={step.num}>
            <div className="process-step-top">
              <span className="process-num">{step.num}</span>
              <span className="process-step-rule" aria-hidden="true" />
            </div>
            <h3 className="process-title">{step.title}</h3>
            <p className="process-desc">{step.desc}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
