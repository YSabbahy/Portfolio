import { useEffect, useRef, useState } from "react";
import { INTRO_MS, playIntro } from "../hooks/introState";

// A reload starts from the top again, with the intro.
const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
if (nav?.type === "reload" && !window.location.hash) {
  window.history.scrollRestoration = "manual";
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  window.scrollTo(0, 0);
}
// The portrait is typed out of the kind of code that built this site.
const CODE = "const[on,setOn]=useState(true);useEffect(()=>{Essence();RaceCore();KemetProtocol();RoyalCheckers()},[]);return<Youssef/>;";

export default function Intro() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(playIntro);
  const [run, setRun] = useState(0);

  // Allow dismissing the intro with Escape.
  useEffect(() => {
    if (!on) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOn(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [on]);

  // "Replay intro" in the command palette.
  useEffect(() => {
    const onReplay = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      setRun((n) => n + 1);
      setOn(true);
    };
    window.addEventListener("replay-intro", onReplay);
    return () => window.removeEventListener("replay-intro", onReplay);
  }, []);

  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!on || !cv || !g) return;
    const w = window.innerWidth, h = window.innerHeight;
    const small = w < 700;
    const dpr = Math.min(window.devicePixelRatio, small ? 1.5 : 2);
    cv.width = w * dpr; cv.height = h * dpr; g.scale(dpr, dpr);
    // Follows whichever of the three themes is active.
    const css = getComputedStyle(document.documentElement);
    const rgb = css.getPropertyValue("--red-rgb").trim() || "239,68,68";
    const ink = css.getPropertyValue("--text").trim() || "#fff";

    const clamp = (x: number) => Math.min(Math.max(x, 0), 1);
    const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
    const start = performance.now();
    let raf = 0;
    const end = window.setTimeout(() => setOn(false), INTRO_MS);

    const img = new Image();
    img.onerror = () => setOn(false);
    img.onload = () => {
      // Sample the portrait: one particle for every visible cell.
      const cols = small ? 52 : 72;
      const rows = Math.round((cols * img.height) / img.width);
      const off = document.createElement("canvas");
      off.width = cols; off.height = rows;
      const og = off.getContext("2d", { willReadFrequently: true })!;
      og.drawImage(img, 0, 0, cols, rows);
      const px = og.getImageData(0, 0, cols, rows).data;
      const dots: { u: number; v: number; light: number; color: string; fx: number; fy: number; delay: number }[] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          if (px[i + 3] < 128) continue;
          const light = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255;
          const angle = Math.random() * Math.PI * 2;
          const far = Math.max(w, h) * (0.4 + Math.random() * 0.5);
          dots.push({
            u: x / cols, v: y / rows, light,
            color: `rgb(${[0, 1, 2].map((c) => Math.min(255, Math.round(px[i + c] * 1.2 + 35))).join(",")})`,
            fx: w / 2 + Math.cos(angle) * far,
            fy: h / 2 + Math.sin(angle) * far,
            delay: (y / rows) * 0.5 + Math.random() * 0.3,
          });
        }
      }

      const ratio = img.height / img.width;
      const bigW = Math.min(w * 0.86, (h * 0.62) / ratio);
      const big = { x: (w - bigW) / 2, y: h * 0.42 - (bigW * ratio) / 2, w: bigW };

      // Every glyph is rendered once here; each frame only copies pixels.
      const gs = Math.ceil((bigW / cols) * 1.35 * dpr);
      const atlas = document.createElement("canvas");
      const chars = [...new Set(CODE)];
      const per = Math.ceil(Math.sqrt(chars.length + dots.length));
      atlas.width = atlas.height = per * gs;
      const ag = atlas.getContext("2d")!;
      ag.font = `700 ${gs}px ui-monospace, Menlo, Consolas, monospace`;
      ag.textAlign = "center";
      ag.textBaseline = "middle";
      const put = (n: number, ch: string, color: string) => {
        ag.fillStyle = color;
        ag.fillText(ch, (n % per) * gs + gs / 2, Math.floor(n / per) * gs + gs / 2);
      };
      chars.forEach((ch, n) => put(n, ch, `rgb(${rgb})`));
      const themed = [...CODE].map((ch) => chars.indexOf(ch));
      dots.forEach((d, i) => put(chars.length + i, CODE[i % CODE.length], d.color));
      const caption = Math.min(big.y + bigW * ratio + 46, h - 80);
      const font = css.getPropertyValue("--font-display") || "system-ui, sans-serif";

      const draw = (now: number) => {
        const s = (now - start) / 1000;
        // The real photo in the hero is where the particles land.
        const hero = document.querySelector(".portrait-media img")?.getBoundingClientRect();
        const to = hero && hero.width > 0 && hero.top < h ? { x: hero.left, y: hero.top, w: hero.width } : big;
        const fly = ease((s - 2.35) / 0.9);
        const box = {
          x: big.x + (to.x - big.x) * fly,
          y: big.y + (to.y - big.y) * fly,
          w: big.w + (to.w - big.w) * fly,
        };
        const boxH = box.w * ratio;
        const cell = box.w / cols;
        // A scan line turns the code into the real photo.
        const scan = clamp((s - 1.75) / 0.6);

        g.clearRect(0, 0, w, h);
        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          if (d.v < scan) continue;
          const k = ease((s - d.delay * 0.6) / 0.9);
          const x = d.fx + (box.x + d.u * box.w - d.fx) * k;
          const y = d.fy + (box.y + d.v * boxH - d.fy) * k;
          const n = k > 0.92 ? chars.length + i : themed[i % CODE.length];
          g.drawImage(atlas, (n % per) * gs, Math.floor(n / per) * gs, gs, gs, x, y, cell * 1.35, cell * 1.35);
        }
        if (scan > 0) {
          g.drawImage(img, 0, 0, img.width, img.height * scan, box.x, box.y, box.w, boxH * scan);
          if (scan < 1) {
            g.fillStyle = `rgb(${rgb})`;
            g.fillRect(box.x, box.y + scan * boxH, box.w, 2);
          }
        }
        const name = ease((s - 0.9) / 0.4) * (1 - ease((s - 2.35) / 0.4));
        if (name > 0) {
          g.globalAlpha = name;
          g.fillStyle = ink;
          g.textAlign = "center";
          g.font = `800 ${Math.min(w * 0.085, 48)}px ${font}`;
          g.fillText("Youssef Sabbahy", w / 2, caption);
          g.font = `500 ${Math.min(w * 0.042, 19)}px ${font}`;
          g.fillText("I don't just write code. I make it feel alive.", w / 2, caption + 36);
          g.globalAlpha = 1;
        }
        if (s * 1000 < INTRO_MS) raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);
    };
    img.src = `${import.meta.env.BASE_URL}images/profile-cutout.webp`;

    return () => {
      img.onload = img.onerror = null;
      cancelAnimationFrame(raf);
      clearTimeout(end);
    };
  }, [on, run]);

  if (!on) return null;
  return (
    <div key={run} className="intro" onClick={() => setOn(false)}>
      <canvas ref={ref} />
      <button type="button" className="intro-skip">Skip</button>
    </div>
  );
}
