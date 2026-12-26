import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../hooks/mediaFlags";

// Plays once per browser tab, and only when the visit starts on the home page.
let seen = false;
try { seen = sessionStorage.getItem("intro") === "1"; } catch { /* storage blocked */ }
const isHome = window.location.pathname.replace(/\/$/, "") === import.meta.env.BASE_URL.replace(/\/$/, "");
export const playIntro = !seen && !prefersReducedMotion && isHome;
export const INTRO_MS = 3400;

type V = [number, number, number];
const APEX: V = [0, -1, 0];
const BASE: V[] = [[-1, 0.6, -1], [1, 0.6, -1], [1, 0.6, 1], [-1, 0.6, 1]];
const EDGES: [V, V][] = BASE.flatMap((b, i) => [[b, BASE[(i + 1) % 4]], [b, APEX]] as [V, V][]);
const PER_EDGE = 34;

export default function Intro() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(playIntro);

  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!on || !cv || !g) return;
    try { sessionStorage.setItem("intro", "1"); } catch { /* storage blocked */ }
    const dpr = Math.min(window.devicePixelRatio, 2);
    const w = window.innerWidth, h = window.innerHeight;
    cv.width = w * dpr; cv.height = h * dpr; g.scale(dpr, dpr);
    const size = Math.min(w, h) * 0.26;
    const pts = EDGES.flatMap(([a, b]) =>
      Array.from({ length: PER_EDGE }, (_, i) => ({
        t: a.map((v, k) => v + (b[k] - v) * (i / (PER_EDGE - 1))) as V,
        x: Math.random() * w, y: Math.random() * h, d: Math.random() * 0.35,
      })),
    );
    const ease = (x: number) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
    const start = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const s = (now - start) / 1000;
      // Follows whichever of the three themes is active.
      const rgb = getComputedStyle(document.documentElement).getPropertyValue("--red-rgb").trim() || "239,68,68";
      const out = ease((s - 2.6) / 0.8);
      const rot = 0.5 + s * 0.45;
      g.clearRect(0, 0, w, h);
      const project = ([x, y, z]: V) => {
        const rx = x * Math.cos(rot) - z * Math.sin(rot);
        const rz = x * Math.sin(rot) + z * Math.cos(rot);
        const p = 4 / (4 + rz);
        return [w / 2 + rx * size * p, h / 2 + (y + rz * 0.18) * size * p, p];
      };
      const solid = ease((s - 1.4) / 0.5) * (1 - out);
      g.lineWidth = 1.2;
      g.shadowColor = `rgb(${rgb})`;
      g.shadowBlur = 14;
      g.strokeStyle = `rgba(${rgb},${0.75 * solid})`;
      EDGES.forEach(([a, b]) => {
        const [x1, y1] = project(a), [x2, y2] = project(b);
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      });
      g.shadowBlur = 8;
      g.fillStyle = `rgba(${rgb},${1 - out})`;
      pts.forEach((q) => {
        const [tx, ty, p] = project(q.t);
        const k = ease((s - q.d) / 1.3);
        const x = q.x + (tx - q.x) * k, y = q.y + (ty - q.y) * k;
        g.beginPath();
        g.arc(x + (x - w / 2) * out * 2.5, y + (y - h / 2) * out * 2.5, 1.7 * p, 0, 7);
        g.fill();
      });
      if (s * 1000 < INTRO_MS) raf = requestAnimationFrame(draw);
      else setOn(false);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [on]);

  if (!on) return null;
  return (
    <div className="intro" onClick={() => setOn(false)}>
      <canvas ref={ref} />
      <button type="button" className="intro-skip">Skip</button>
    </div>
  );
}
