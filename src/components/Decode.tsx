import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../hooks/mediaFlags";

const GLYPHS = ["𓁹", "𓂀", "𓃭", "𓆣", "𓉔", "𓆓", "𓊪", "𓈖"];

/** Shows hieroglyphs, then decodes to `text` once, when scrolled into view. */
export default function Decode({ text, delay = 0, duration = 800 }: { text: string; delay?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<number>(prefersReducedMotion ? text.length : 0);

  useEffect(() => {
    if (prefersReducedMotion || !ref.current) return;
    let raf = 0;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      timer = window.setTimeout(() => {
        const start = performance.now();
        const tick = (now: number) => {
          const n = Math.min(text.length, Math.floor(((now - start) / duration) * text.length));
          setShown(n);
          if (n < text.length) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, delay);
    });
    io.observe(ref.current);
    return () => { io.disconnect(); clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [text, delay, duration]);

  const done = shown >= text.length;
  // The invisible real text keeps the layout from jumping while decoding.
  return (
    <span ref={ref} className="decode">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={done ? undefined : "decode-ghost"}>{text}</span>
      {!done && (
        <span aria-hidden="true" className="decode-live">
          {text.split("").map((c, i) => (i < shown || !/[a-z]/i.test(c) ? c : GLYPHS[(i * 7 + shown) % GLYPHS.length])).join("")}
        </span>
      )}
    </span>
  );
}
