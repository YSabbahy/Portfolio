import { SKILL_GROUPS } from "../data/skills";
import Reveal from "./Reveal";

const GROUP_SUBTITLES: Record<string, string> = {
  frontend: "Interfaces, motion & 3D",
  backend: "APIs, auth & relational data",
  tools: "Build pipeline & shipping",
  programming: "Core CS & problem solving",
};

export default function Skills() {
  return (
    <section
      className="section-block px-6 md:px-16 max-w-7xl mx-auto relative z-10 py-14 sm:py-16 md:py-20"
      data-index="03"
      id="skills"
    >
      <Reveal className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <span className="section-eyebrow">Toolkit</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-3">Skills</h2>
        </div>
        <p className="text-gray-400 text-sm max-w-md">
          A focused stack chosen for shipped production speed, crisp motion, and maintainable architecture.
        </p>
      </Reveal>
      <Reveal className="skills-grid">
        {SKILL_GROUPS.map((group, idx) => (
          <div className="skill-group" key={group.id}>
            <div className="skill-group-head">
              <div>
                <h3 className="skill-group-title">{group.title}</h3>
                {GROUP_SUBTITLES[group.id] && (
                  <p className="skill-group-sub">{GROUP_SUBTITLES[group.id]}</p>
                )}
              </div>
              <span className="skill-group-num" aria-hidden="true">
                {String(idx + 1).padStart(2, "0")}
              </span>
            </div>
            <ul className="skill-list">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
