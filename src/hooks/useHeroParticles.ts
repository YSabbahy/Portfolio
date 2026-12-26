import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion } from './mediaFlags';

const FRAME_INTERVAL = 25;
const LINE_ALPHA_BUCKETS = 8;
// Phones redraw less often; each step is scaled so the drift speed is unchanged.
const SMALL_SCREEN_FRAME_INTERVAL = 50;
const SMALL_SCREEN = 768;
// The first frame is drawn at once; movement starts after the page has settled.
const SMALL_SCREEN_START_DELAY = 1500;

type Particle = { x: number; y: number; vx: number; vy: number; depth: number };

const isSmall = () => window.innerWidth < SMALL_SCREEN;

/**
 * Drives the animated particle-field canvas behind the hero section,
 * including accent-color theming, pointer repulsion, and connecting lines
 * between nearby particles. Ported 1:1 from the original vanilla script.
 */
export function useHeroParticles(canvasRef: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let particles: Particle[] = [];
    const lineBucketPaths: (Path2D | null)[] = new Array(LINE_ALPHA_BUCKETS).fill(null);
    let rafId: number | null = null;
    let redrawId: number | null = null;
    let docHeight = 0;
    let seededWidth = 0;
    let seededHeight = 0;
    const mouse: { x: number | null; y: number | null } = { x: null, y: null };
    let accentRGB = '239, 68, 68';
    let alphas = { dot: 0.55, line: 0.3 };

    const refreshThemeCache = () => {
      const styles = getComputedStyle(document.documentElement);
      accentRGB = styles.getPropertyValue('--red-rgb').trim() || '239, 68, 68';
      alphas = {
        dot: parseFloat(styles.getPropertyValue('--particle-dot-alpha')) || 0.55,
        line: parseFloat(styles.getPropertyValue('--particle-line-alpha')) || 0.3,
      };
    };

    const sizeCanvas = () => {
      docHeight = document.documentElement.scrollHeight;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      // A phone's address bar showing/hiding fires `resize`; keep the same
      // particles then, so a still field doesn't jump around.
      if (seededWidth === window.innerWidth && seededHeight === docHeight) return;
      seededWidth = window.innerWidth;
      seededHeight = docHeight;

      const isMobile = window.innerWidth < 768;
      const divisor = prefersReducedMotion ? 16000 : isMobile ? 20000 : 5500;
      const cap = isMobile ? 210 : 500;
      const count = Math.min(cap, Math.floor((window.innerWidth * docHeight) / divisor));

      particles = Array.from({ length: count }, () => {
        const depth = 0.4 + 1.3 * Math.random();
        return {
          x: Math.random() * window.innerWidth,
          y: Math.random() * docHeight,
          vx: 0.22 * (Math.random() - 0.5) * depth,
          vy: 0.22 * (Math.random() - 0.5) * depth,
          depth,
        };
      });
    };

    const refreshDocHeight = () => {
      const nextHeight = document.documentElement.scrollHeight;
      if (nextHeight > docHeight) {
        sizeCanvas();
        requestRedraw();
      }
    };

    refreshThemeCache();
    const themeObserver = new MutationObserver(() => {
      refreshThemeCache();
      requestRedraw();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-mode'],
    });

    let lastFrame = 0;

    // Nearer dots shift further with the pointer, which gives the field depth.
    const shift = { x: 0, y: 0 };

    const draw = (move: number) => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      particles.forEach(p => {
        if (!move) return;
        p.x += p.vx * move;
        p.y += p.vy * move;
        if (p.x < 0 || p.x > window.innerWidth) p.vx *= -1;
        if (p.y < 0 || p.y > docHeight) p.vy *= -1;
        if (mouse.x !== null && mouse.y !== null) {
          const dx = p.x - mouse.x;
          const dy = p.y - scrollTop - mouse.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 110) {
            const push = ((110 - dist) / 110) * 1.1;
            p.x += (dx / dist) * push;
            p.y += (dy / dist) * push;
          }
        }
      });

      if (move) {
        const tx = mouse.x === null ? 0 : mouse.x / window.innerWidth - 0.5;
        const ty = mouse.y === null ? 0 : mouse.y / window.innerHeight - 0.5;
        shift.x += (tx - shift.x) * 0.08;
        shift.y += (ty - shift.y) * 0.08;
      }
      const dark = document.documentElement.dataset.mode !== 'light';
      const at = (p: Particle) => ({
        x: p.x - shift.x * 40 * p.depth,
        y: p.y - scrollTop - shift.y * 40 * p.depth,
      });

      const visible = particles
        .filter(p => {
          const y = p.y - scrollTop;
          return y > -150 && y < window.innerHeight + 150;
        })
        .sort((a, b) => a.x - b.x);

      const lineBuckets = lineBucketPaths;
      for (let b = 0; b < LINE_ALPHA_BUCKETS; b++) lineBuckets[b] = null;

      for (let i = 0; i < visible.length; i++) {
        for (let j = i + 1; j < visible.length; j++) {
          const dx = visible[j].x - visible[i].x;
          if (dx > 170) break;
          const dy = visible[i].y - visible[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170) {
            const depth = (visible[i].depth + visible[j].depth) / 2;
            const strength = (1 - dist / 170) * alphas.line * depth;
            const bucket = Math.max(
              0,
              Math.min(
                LINE_ALPHA_BUCKETS - 1,
                Math.round((strength / alphas.line) * (LINE_ALPHA_BUCKETS - 1))
              )
            );
            let path = lineBuckets[bucket];
            if (!path) {
              path = new Path2D();
              lineBuckets[bucket] = path;
            }
            const from = at(visible[i]);
            const to = at(visible[j]);
            path.moveTo(from.x, from.y);
            path.lineTo(to.x, to.y);
          }
        }
      }

      ctx.lineWidth = 1;
      for (let b = 0; b < LINE_ALPHA_BUCKETS; b++) {
        const path = lineBuckets[b];
        if (!path) continue;
        const strength = (alphas.line * (b + 1)) / LINE_ALPHA_BUCKETS;
        ctx.strokeStyle = `rgba(${accentRGB}, ${strength.toFixed(3)})`;
        ctx.stroke(path);
      }

      visible.forEach(p => {
        const { x, y } = at(p);
        ctx.fillStyle = `rgba(${dark ? '255, 255, 255' : accentRGB}, ${Math.min(1, alphas.dot * p.depth).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.7 * p.depth, 0, 2 * Math.PI);
        ctx.fill();
      });
    };

    const requestRedraw = () => {
      if (redrawId !== null || rafId !== null) return;
      redrawId = requestAnimationFrame(() => {
        redrawId = null;
        draw(0);
      });
    };

    const step = (now: number) => {
      if (document.hidden) {
        rafId = null;
        return;
      }
      const small = isSmall();
      if (now - lastFrame >= (small ? SMALL_SCREEN_FRAME_INTERVAL : FRAME_INTERVAL)) {
        lastFrame = now;
        draw(small ? 1.5 : 1);
      }
      rafId = requestAnimationFrame(step);
    };

    const start = () => {
      if (prefersReducedMotion) requestRedraw();
      else if (rafId === null) rafId = requestAnimationFrame(step);
    };
    const stop = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (redrawId !== null) cancelAnimationFrame(redrawId);
      rafId = null;
      redrawId = null;
    };

    const onPointerMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        mouse.x = null;
        mouse.y = null;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mouseout', onMouseOut);

    sizeCanvas();
    canvas.classList.add('is-active');
    canvas.style.opacity = '0.85';
    let startTimer: number | undefined;
    if (isSmall()) {
      requestRedraw();
      startTimer = window.setTimeout(start, SMALL_SCREEN_START_DELAY);
    } else {
      start();
    }

    let resizeTimer: number | undefined;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        sizeCanvas();
        start();
      }, 150);
    };
    window.addEventListener('scroll', requestRedraw, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('load', refreshDocHeight);

    let resizeObserver = null;
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(refreshDocHeight);
      resizeObserver.observe(document.body);
    }

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      stop();
      themeObserver.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mouseout', onMouseOut);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', requestRedraw);
      window.removeEventListener('load', refreshDocHeight);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      clearTimeout(resizeTimer);
      clearTimeout(startTimer);
    };
  }, [canvasRef]);
}
