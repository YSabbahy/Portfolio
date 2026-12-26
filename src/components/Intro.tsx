import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../hooks/mediaFlags";

// A reload starts from the top again, with the intro.
const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
if (nav?.type === "reload") {
  window.history.scrollRestoration = "manual";
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  window.scrollTo(0, 0);
}
const isHome = window.location.pathname.replace(/\/$/, "") === import.meta.env.BASE_URL.replace(/\/$/, "");
export const playIntro = !prefersReducedMotion && isHome;
export const INTRO_MS = 4400;

type V = [number, number, number];
const APEX: V = [0, -1, 0];
const BASE: V[] = [[-1, 0.6, -1], [1, 0.6, -1], [1, 0.6, 1], [-1, 0.6, 1]];
const EDGES: [V, V][] = BASE.flatMap((b, i) => [[b, BASE[(i + 1) % 4]], [b, APEX]] as [V, V][]);
export default function Intro() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(playIntro);

  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!on || !cv || !g) return;
    const small = window.innerWidth < 700;
    const dpr = Math.min(window.devicePixelRatio, small ? 1.5 : 2);
    const w = window.innerWidth, h = window.innerHeight;
    cv.width = w * dpr; cv.height = h * dpr; g.scale(dpr, dpr);
    const size = Math.min(w, h) * 0.27;
    // Follows whichever of the three themes is active.
    const rgb = getComputedStyle(document.documentElement).getPropertyValue("--red-rgb").trim() || "239,68,68";

    // One pre-rendered glow is far cheaper than shadowBlur on thousands of dots.
    const glow = document.createElement("canvas");
    glow.width = glow.height = 32;
    const gg = glow.getContext("2d")!;
    const grad = gg.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.2, `rgba(${rgb},0.95)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    gg.fillStyle = grad; gg.fillRect(0, 0, 32, 32);

    const r = Math.random;
    // Stone courses: most dots sit on the rims of 16 levels, bottom builds first.
    const dust = Array.from({ length: small ? 900 : 2200 }, (_, i) => {
      const level = i % 16, k = 1 - level / 16, side = (i >> 4) % 4, u = r() * 2 - 1;
      const [x, z] = [[u, -1], [1, u], [u, 1], [-1, u]][side];
      return {
        t: [x * k, 0.65 - (level / 16) * 1.65, z * k] as V,
        a: r() * Math.PI * 2, rad: 1.5 + r() * 3, y: (r() - 0.5) * 3,
        d: level * 0.07 + r() * 0.25, s: 0.5 + r(),
      };
    });
    const stars = Array.from({ length: small ? 120 : 260 }, () => ({ x: r() - 0.5, y: r() - 0.5, z: r() }));

    const clamp = (x: number) => Math.min(Math.max(x, 0), 1);
    const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
    const start = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const s = (now - start) / 1000;
      const dive = Math.pow(clamp((s - 3.2) / 1.2), 3);
      const zoom = 1 + dive * 14;
      const rot = 0.4 + s * 0.55 + dive * 1.5;
      const cx = w / 2, cy = h / 2;
      const project = ([x, y, z]: V) => {
        const rx = x * Math.cos(rot) - z * Math.sin(rot);
        const rz = x * Math.sin(rot) + z * Math.cos(rot);
        const p = 4 / (4 + rz);
        return [cx + rx * size * p * zoom, cy + (y + rz * 0.22) * size * p * zoom, p];
      };
      const dot = (x: number, y: number, d: number, alpha: number) => {
        g.globalAlpha = alpha;
        g.drawImage(glow, x - d / 2, y - d / 2, d, d);
      };
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.clearRect(0, 0, w, h);
      g.globalCompositeOperation = "lighter";

      stars.forEach((q) => {
        const z = (((q.z - s * 0.06 - dive * 1.2) % 1) + 1) % 1 + 0.08;
        dot(cx + (q.x * w * 0.6) / z, cy + (q.y * h * 0.6) / z, 5 - z * 3, 0.55 * (1 - z / 1.1));
      });

      const built = ease((s - 1.7) / 0.6);
      const apex = project(APEX);
      // Faces and edges light up once the stones are in place.
      EDGES.forEach(([a, b], i) => {
        const [x1, y1] = project(a), [x2, y2] = project(b);
        g.globalAlpha = built * (1 - dive);
        if (i % 2 === 0) {
          g.fillStyle = `rgba(${rgb},0.07)`;
          g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(apex[0], apex[1]); g.fill();
        }
        [[7, 0.18], [1.5, 0.95]].forEach(([width, alpha]) => {
          g.lineWidth = width; g.strokeStyle = `rgba(${rgb},${alpha})`;
          g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
        });
      });

      dust.forEach((q) => {
        const k = ease((s - q.d) / 1.1);
        const angle = q.a + s * 2.2;
        const from: V = [Math.cos(angle) * q.rad, q.y, Math.sin(angle) * q.rad];
        const [x, y, p] = project(from.map((v, i) => v + (q.t[i] - v) * k) as V);
        dot(x, y, (3 + q.s * 3) * p * (1 + dive * 2), 0.75 * (1 - dive * 0.7));
      });

      // Beam from the capstone, then a shockwave across the ground.
      const flash = ease((s - 2.1) / 0.45) * (1 - dive);
      if (flash > 0) {
        const beam = g.createLinearGradient(apex[0] - 40, 0, apex[0] + 40, 0);
        beam.addColorStop(0, `rgba(${rgb},0)`);
        beam.addColorStop(0.5, `rgba(${rgb},0.8)`);
        beam.addColorStop(1, `rgba(${rgb},0)`);
        g.globalAlpha = flash; g.fillStyle = beam;
        g.fillRect(apex[0] - 40, apex[1] * (1 - flash), 80, apex[1] * flash);
        dot(apex[0], apex[1], 130 + Math.sin(s * 9) * 18, flash);
      }
      const wave = clamp((s - 2.2) / 1);
      if (wave > 0 && wave < 1) {
        g.globalAlpha = 1 - wave; g.lineWidth = 3; g.strokeStyle = `rgb(${rgb})`;
        g.beginPath();
        g.ellipse(cx, cy + size * 0.65, size * (1 + wave * 4), size * (0.28 + wave), 0, 0, Math.PI * 2);
        g.stroke();
      }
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
