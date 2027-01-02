import { useCallback, useEffect, useRef, useState } from "react";
import {
  INTRO_FADE_DUR,
  INTRO_FADE_START,
  INTRO_FLY_DUR,
  INTRO_FLY_START,
  INTRO_LOAD_TIMEOUT_MS,
  INTRO_MS,
  INTRO_SCAN_DUR,
  INTRO_SCAN_START,
  playIntro,
} from "../hooks/introState";

const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
if (playIntro && nav?.type === "reload") {
  window.history.scrollRestoration = "manual";
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

// The portrait is typed out of the kind of code that built this site.
const CODE = "const[on,setOn]=useState(true);useEffect(()=>{Essence();RaceCore();KemetProtocol();RoyalCheckers()},[]);return<Youssef/>;";

export default function Intro() {
  const ref = useRef<HTMLCanvasElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const [runId, setRunId] = useState(playIntro ? 1 : 0);
  const [ready, setReady] = useState(false);
  const on = runId > 0;

  const dismiss = useCallback(() => {
    document.documentElement.classList.remove("is-intro-playing");
    setReady(false);
    setRunId(0);
  }, []);

  useEffect(() => {
    const onReplay = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.classList.add("is-intro-playing");
      setReady(false);
      setRunId((n) => n + 1);
    };
    window.addEventListener("replay-intro", onReplay);
    return () => window.removeEventListener("replay-intro", onReplay);
  }, []);

  useEffect(() => {
    if (!on) {
      document.documentElement.classList.remove("is-intro-playing");
      return;
    }
    document.documentElement.classList.add("is-intro-playing");
    try {
      sessionStorage.setItem("portfolioIntroSeen", "1");
    } catch {
      /* storage blocked — ignore */
    }
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) {
      dismiss();
      return;
    }
    const w = window.innerWidth, h = window.innerHeight;
    const small = w < 700;
    const dpr = Math.min(window.devicePixelRatio, small ? 1.5 : 2);
    cv.width = w * dpr; cv.height = h * dpr; g.scale(dpr, dpr);
    // Follows whichever theme & light/dark mode is active.
    const css = getComputedStyle(document.documentElement);
    const bg = css.getPropertyValue("--bg").trim() || "#030303";
    const rgb = css.getPropertyValue("--red-rgb").trim() || "239,68,68";
    const ink = css.getPropertyValue("--text").trim() || "#fff";

    const clamp = (x: number) => Math.min(Math.max(x, 0), 1);
    const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
    let raf = 0;
    let end = 0;
    let cancelled = false;
    let revealedHero = false;

    // Never trap the visitor on the overlay if the image fails or stalls.
    const loadGuard = window.setTimeout(dismiss, INTRO_LOAD_TIMEOUT_MS);

    const img = new Image();
    img.onerror = dismiss;
    img.onload = () => {
      if (cancelled) return;
      clearTimeout(loadGuard);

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
      const big = { x: (w - bigW) / 2, y: h * 0.42 - (bigW * ratio) / 2, w: bigW, h: bigW * ratio };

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
      const caption = Math.min(big.y + big.h + 46, h - 80);
      const font = css.getPropertyValue("--font-display") || "system-ui, sans-serif";

      // Start the clock only after the image and glyph atlas are ready so slow
      // devices never skip straight into the fade-out mid-flight.
      setReady(true);
      const start = performance.now();
      end = window.setTimeout(dismiss, INTRO_MS + 120);

      const draw = (now: number) => {
        if (cancelled) return;
        const s = (now - start) / 1000;

        // Only target the hero photo when it is actually visible inside the viewport.
        const hero = document.querySelector(".portrait-media img")?.getBoundingClientRect();
        const heroVisible = hero && hero.width > 0 && hero.height > 0 && hero.bottom > 0 && hero.top < h;
        const to = heroVisible ? { x: hero.left, y: hero.top, w: hero.width, h: hero.height } : big;

        const scan = clamp((s - INTRO_SCAN_START) / INTRO_SCAN_DUR);
        const fly = ease((s - INTRO_FLY_START) / INTRO_FLY_DUR);
        const bgFade = ease((s - INTRO_FLY_START) / (INTRO_FLY_DUR * 0.9));
        const fade = ease((s - INTRO_FADE_START) / INTRO_FADE_DUR);

        // Reveal the real hero portrait right as the flying copy lands on it,
        // then cross-fade the canvas copy out directly over it — zero double-vision.
        if (!revealedHero && (fly >= 1 || !heroVisible && s >= INTRO_FADE_START)) {
          revealedHero = true;
          document.documentElement.classList.remove("is-intro-playing");
        }

        const box = {
          x: big.x + (to.x - big.x) * fly,
          y: big.y + (to.y - big.y) * fly,
          w: big.w + (to.w - big.w) * fly,
          h: big.h + (to.h - big.h) * fly,
        };
        const cell = box.w / cols;

        g.clearRect(0, 0, w, h);

        // Draw backdrop in canvas so it fades independently of the portrait.
        if (bgFade < 1) {
          g.globalAlpha = 1 - bgFade;
          g.fillStyle = bg;
          g.fillRect(0, 0, w, h);
          g.globalAlpha = 1;
        }

        if (skipRef.current) {
          skipRef.current.style.opacity = String(1 - bgFade);
        }

        const portraitAlpha = heroVisible ? 1 - fade : 1 - ease((s - INTRO_FLY_START) / (INTRO_FLY_DUR + INTRO_FADE_DUR));
        if (portraitAlpha > 0) {
          g.globalAlpha = portraitAlpha;
          for (let i = 0; i < dots.length; i++) {
            const d = dots[i];
            if (d.v < scan) continue;
            const k = ease((s - d.delay * 0.42) / 0.62);
            const x = d.fx + (box.x + d.u * box.w - d.fx) * k;
            const y = d.fy + (box.y + d.v * box.h - d.fy) * k;
            const n = k > 0.92 ? chars.length + i : themed[i % CODE.length];
            g.drawImage(atlas, (n % per) * gs, Math.floor(n / per) * gs, gs, gs, x, y, cell * 1.35, cell * 1.35);
          }
          if (scan > 0) {
            g.drawImage(img, 0, 0, img.width, img.height * scan, box.x, box.y, box.w, box.h * scan);
            if (scan < 1) {
              g.fillStyle = `rgb(${rgb})`;
              g.fillRect(box.x, box.y + scan * box.h, box.w, 2);
            }
          }
          g.globalAlpha = 1;
        }

        const name = ease((s - 0.55) / 0.3) * (1 - ease((s - INTRO_FLY_START) / 0.3));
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

        if (s * 1000 < INTRO_MS) {
          raf = requestAnimationFrame(draw);
        } else {
          dismiss();
        }
      };
      raf = requestAnimationFrame(draw);
    };
    img.src = `${import.meta.env.BASE_URL}images/profile-cutout.webp`;

    return () => {
      cancelled = true;
      img.onload = img.onerror = null;
      cancelAnimationFrame(raf);
      clearTimeout(loadGuard);
      clearTimeout(end);
      document.documentElement.classList.remove("is-intro-playing");
    };
  }, [dismiss, on, runId]);

  if (!on) return null;
  return (
    <div className={`intro${ready ? " is-ready" : ""}`} onClick={dismiss}>
      <canvas ref={ref} />
      <button type="button" className="intro-skip" ref={skipRef}>
        Skip
      </button>
    </div>
  );
}
