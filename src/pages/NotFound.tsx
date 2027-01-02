import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  useEffect(() => {
    document.title = "Page not found — Youssef Sabbahy";
    return () => {
      document.title = "Youssef Sabbahy — Front-end Developer";
    };
  }, []);

  return (
    <section className="px-6 md:px-16 max-w-3xl mx-auto relative z-10 py-40 text-center">
      <span className="section-eyebrow">404</span>
      <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mt-3">
        That page doesn't exist.
      </h1>
      <p className="text-gray-400 mt-4">
        The link might be outdated, or the page moved somewhere else.
      </p>
      <div className="flex flex-wrap justify-center gap-4 mt-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-medium px-6 py-3 rounded-full text-sm transition-colors"
        >
          ← Back home
        </Link>
        <Link
          to="/#projects"
          className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 font-medium px-6 py-3 rounded-full text-sm transition-colors"
        >
          View projects
        </Link>
      </div>
    </section>
  );
}
