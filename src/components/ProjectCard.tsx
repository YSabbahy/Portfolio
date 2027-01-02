import { useEffect, useRef, type MouseEvent } from "react";
import { prefersReducedMotion } from "../hooks/mediaFlags";
import { Link } from "react-router-dom";
import type { Project } from "../data/projects";
import { useCardTilt } from "../hooks/useCardTilt";
import { useClickSound } from "../hooks/useClickSound";
import { useViewTransitionNav } from "../hooks/useViewTransitionNav";

// Poster first; the clip is fetched as the card gets close, and only decodes
// while it is on screen or about to be.
function pickPoster(poster?: string, srcSet?: string) {
  if (!srcSet || typeof window === "undefined" || window.innerWidth >= 768) return poster;
  const mobileCandidate = srcSet
    .split(",")
    .map((entry) => entry.trim().split(/\s+/))
    .find(([, descriptor]) => descriptor === "720w")?.[0];
  return mobileCandidate || poster;
}

function Clip({ src, poster, posterSrcSet }: { src: string; poster?: string; posterSrcSet?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const resolvedPoster = pickPoster(poster, posterSrcSet);
  useEffect(() => {
    const v = ref.current;
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!v || saveData || prefersReducedMotion) return;
    const load = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        v.preload = "auto";
        if (!v.src) v.src = src;
        load.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    const play = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return v.pause();
        if (!v.src) v.src = src;
        v.play().catch(() => {});
      },
      { rootMargin: "100px 0px" },
    );
    load.observe(v);
    play.observe(v);
    return () => {
      load.disconnect();
      play.disconnect();
    };
  }, [src]);
  return <video ref={ref} aria-hidden="true" poster={resolvedPoster} muted loop playsInline preload="none" />;
}

export default function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const { ref: tiltRef, onMouseEnter, onMouseMove, onMouseLeave } = useCardTilt();
  const playClick = useClickSound();
  const navigateWithTransition = useViewTransitionNav();
  const caseStudyPath = `/project/${project.id}`;

  // Only intercept a plain left-click. Modifier/middle clicks should still
  // open in a new tab etc. exactly like a normal <a>.
  const handleCaseStudyClick = (event: MouseEvent<HTMLAnchorElement>) => {
    playClick();
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    navigateWithTransition(caseStudyPath);
  };

  return (
    <div
      className={`project-card group${featured ? " project-card--featured" : ""}`}
      ref={tiltRef}
      onMouseEnter={onMouseEnter}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      {(() => {
        const media = (
          <div className="project-media" style={{ viewTransitionName: `pc-media-${project.id}` }}>
            {project.video ? (
              <Clip src={project.video} poster={project.image} posterSrcSet={project.imageSrcSet} />
            ) : project.image ? (
              <img
                alt={project.imageAlt}
                decoding="async"
                height={project.height}
                loading="lazy"
                sizes={featured ? "(min-width: 768px) 700px, 90vw" : "(min-width: 768px) 420px, 90vw"}
                src={project.image}
                srcSet={project.imageSrcSet}
                width={project.width}
              />
            ) : (
              <div
                className={`project-media-glyph-wrap ${project.placeholderClass ?? ""}`}
                role="img"
                aria-label={project.imageAlt}
              >
                <span className="project-media-glyph">{project.placeholderGlyph ?? "◆"}</span>
              </div>
            )}
            <div className="project-media-overlay" />
            {(project.index || project.video) && (
              <div className="project-media-hud" aria-hidden="true">
                {project.index && <span className="project-hud-index">{project.index}</span>}
                {project.video && (
                  <span className="project-hud-live">
                    <span className="project-hud-dot" />
                    Preview
                  </span>
                )}
              </div>
            )}
          </div>
        );
        return project.liveUrl ? (
          <a
            aria-hidden="true"
            className="project-media-link"
            href={project.liveUrl}
            rel="noopener noreferrer"
            tabIndex={-1}
            target="_blank"
          >
            {media}
          </a>
        ) : (
          <div className="project-media-link">{media}</div>
        );
      })()}
      <div className="project-body">
        {featured && <span className="project-badge">Featured project</span>}
        <div className="flex items-start justify-between gap-3">
          <h3
            className={
              featured
                ? "font-display text-3xl sm:text-4xl font-bold text-white"
                : "font-display text-xl font-bold text-white"
            }
            style={{ viewTransitionName: `pc-title-${project.id}` }}
          >
            {project.name}
          </h3>
          {project.liveUrl && <a
            aria-hidden="true"
            className="project-arrow"
            href={project.liveUrl}
            rel="noopener noreferrer"
            tabIndex={-1}
            target="_blank"
            onClick={playClick}
          >
            ↗
          </a>}
        </div>
        <p
          className={
            featured
              ? "text-base text-gray-400 mt-2 leading-relaxed"
              : "text-sm text-gray-400 mt-2 leading-relaxed"
          }
        >
          {project.description}
        </p>
        {featured && project.highlights && project.highlights.length > 0 && (
          <div className="project-highlights">
            {project.highlights.map((item) => (
              <span key={item} className="project-highlight-pill">
                {item}
              </span>
            ))}
          </div>
        )}
        <div className="project-tags">
          {project.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <div className="project-links">
          {project.liveUrl && <a href={project.liveUrl} rel="noopener noreferrer" target="_blank">
            Live Demo ↗
          </a>}
          {project.codeUrl && <a href={project.codeUrl} rel="noopener noreferrer" target="_blank">
            Code
          </a>}
          {!project.noCaseStudy && <Link className="project-cs-link" to={caseStudyPath} onClick={handleCaseStudyClick}>
            Case Study →
          </Link>}
        </div>
      </div>
    </div>
  );
}
