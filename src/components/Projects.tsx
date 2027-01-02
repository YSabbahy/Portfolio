import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { PROJECTS } from "../data/projects";
import { useProjectGridStagger } from "../hooks/useProjectGridStagger";
import Reveal from "./Reveal";
import ProjectCard from "./ProjectCard";

const FILTERS = ["All", "Full-stack", "E-commerce", "Game", "Interactive"];

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState("All");
  // Re-runs whenever the filter changes so freshly-rendered cards get revealed.
  const gridRef = useProjectGridStagger(activeFilter);

  const filtered = useMemo(() => {
    if (activeFilter === "All") return PROJECTS;
    return PROJECTS.filter((project) => project.tags.includes(activeFilter));
  }, [activeFilter]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: PROJECTS.length };
    for (const f of FILTERS.slice(1)) {
      map[f] = PROJECTS.filter((p) => p.tags.includes(f)).length;
    }
    return map;
  }, []);

  const [featuredProject, ...otherProjects] = filtered;

  return (
    <section
      className="section-block px-6 md:px-16 max-w-7xl mx-auto relative z-10 py-10 sm:py-12 md:py-16"
      data-index="02"
      id="projects"
    >
      <Reveal className="mb-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="section-eyebrow">Selected Work</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-3">Projects</h2>
            <p className="text-gray-400 mt-3 max-w-xl">
              Four shipped builds — from full-stack storefronts to a 3D checkers engine. Every
              project includes live previews and a deep case study.
            </p>
          </div>
          <a
            className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors font-mono self-start md:self-auto pb-1 border-b border-white/10 hover:border-red-500"
            href="https://github.com/YSabbahy"
            rel="noopener noreferrer"
            target="_blank"
          >
            All repositories on GitHub <span>↗</span>
          </a>
        </div>
        <div className="filter-row" role="group" aria-label="Filter projects by category">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`filter-chip${activeFilter === filter ? " is-active" : ""}`}
              onClick={() => setActiveFilter(filter)}
              aria-pressed={activeFilter === filter}
            >
              <span>{filter}</span>
              <span className="filter-count">{counts[filter]}</span>
            </button>
          ))}
        </div>
      </Reveal>
      <p className="sr-only" role="status">
        Showing {filtered.length} {filtered.length === 1 ? "project" : "projects"}
        {activeFilter === "All" ? "" : ` in ${activeFilter}`}
      </p>
      {featuredProject ? (
        // `key` gives each filter a brand-new grid, so no card DOM node (and no
        // leftover `is-in` class / tilt transform) is ever reused for a
        // different project when the filter changes.
        <div className="project-grid" key={activeFilter} ref={gridRef}>
          <div className="project-featured-row">
            <ProjectCard featured project={featuredProject} />
          </div>
          {otherProjects.length > 0 && (
            <div
              className="project-others"
              style={{ "--cols": Math.min(otherProjects.length, 3) } as React.CSSProperties}
            >
              {otherProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="text-gray-500 text-sm mt-10">No projects in this category yet.</p>
      )}
      <Reveal className="mt-8">
        <Link to="/project/assistant-worker" className="arch-spotlight group">
          <div className="arch-spotlight-glyph" aria-hidden="true">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
              <path d="M13 10.5l-2.5 3.5h2l-.5 2.5 2.5-3.5h-2l.5-2.5Z" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <div className="arch-spotlight-body">
            <span className="arch-spotlight-eyebrow">Back-end Architecture Study</span>
            <strong className="arch-spotlight-title">Cloudflare Worker &amp; Durable Objects</strong>
            <span className="arch-spotlight-desc">
              How the live portfolio assistant routes, rate-limits, and answers questions at the edge.
            </span>
          </div>
          <span className="arch-spotlight-cta">
            Read Study <span aria-hidden="true">→</span>
          </span>
        </Link>
      </Reveal>
    </section>
  );
}