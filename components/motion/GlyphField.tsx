"use client";

import { useEffect, useRef, type RefObject } from "react";

const GLYPHS = "01<>/{}[]=+*#%&$@ai:;.-_~ABCDEFGHJKLMNPQRSTUVWXYZ0123456789".split("");
const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

type Spark = { i: number; life: number };

/** Monospace "runtime" field: static grid pre-rendered once; only cells near the cursor, a scroll-driven scan band and a few sparks animate. */
export default function GlyphField({ scan, className = "", density = 1 }: { scan?: RefObject<number>; className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const base = document.createElement("canvas");
    const bctx = base.getContext("2d");
    if (!canvas || !ctx || !bctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim() || "monospace";
    const pointer = { x: -9999, y: -9999 };
    let w = 0;
    let h = 0;
    let cell = 18;
    let cols = 0;
    let rows = 0;
    let chars: string[] = [];
    let alpha: number[] = [];
    let sparks: Spark[] = [];
    let raf = 0;
    let running = false;
    let inView = true;
    let tick = 0;

    const font = () => `${Math.round(cell * 0.62)}px ${mono}`;
    const center = (i: number) => ({ x: (i % cols) * cell + cell / 2, y: Math.floor(i / cols) * cell + cell / 2 });

    const paintBase = () => {
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, w, h);
      bctx.font = font();
      bctx.textAlign = "center";
      bctx.textBaseline = "middle";
      for (let i = 0; i < chars.length; i++) {
        const c = center(i);
        bctx.fillStyle = alpha[i] < 0 ? `rgba(59,43,255,${-alpha[i]})` : `rgba(13,13,11,${alpha[i]})`;
        bctx.fillText(chars[i], c.x, c.y);
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      cell = w < 640 ? 15 : 18;
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);
      chars = Array.from({ length: cols * rows }, () => (Math.random() < density ? pick() : " "));
      alpha = chars.map(() => (density < 1 && Math.random() < 0.16 ? -(0.3 + Math.random() * 0.3) : density < 1 ? 0.12 + Math.random() * 0.16 : 0.05 + Math.random() * 0.11));
      for (const c of [canvas, base]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintBase();
      draw();
    };

    const glyph = (i: number, color: string) => {
      const c = center(i);
      ctx.clearRect(c.x - cell / 2, c.y - cell / 2, cell, cell);
      ctx.fillStyle = color;
      ctx.fillText(pick(), c.x, c.y);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(base, 0, 0, w, h);
      if (reduce) return;
      ctx.font = font();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const R = 130;
      if (pointer.x > -R) {
        const c0 = Math.max(0, Math.floor((pointer.x - R) / cell));
        const c1 = Math.min(cols - 1, Math.ceil((pointer.x + R) / cell));
        const r0 = Math.max(0, Math.floor((pointer.y - R) / cell));
        const r1 = Math.min(rows - 1, Math.ceil((pointer.y + R) / cell));
        for (let ry = r0; ry <= r1; ry++) {
          for (let cx = c0; cx <= c1; cx++) {
            const i = ry * cols + cx;
            const c = center(i);
            const d = Math.hypot(c.x - pointer.x, c.y - pointer.y);
            if (d > R || Math.random() > 0.55) continue;
            glyph(i, `rgba(59,43,255,${(1 - d / R) * 0.85})`);
          }
        }
      }

      const p = scan?.current ?? -1;
      if (p > 0 && p < 1) {
        const band = Math.floor(p * rows);
        for (let ry = Math.max(0, band - 1); ry <= Math.min(rows - 1, band + 1); ry++) {
          for (let cx = 0; cx < cols; cx++) {
            if (Math.random() > 0.4) continue;
            glyph(ry * cols + cx, `rgba(59,43,255,${ry === band ? 0.7 : 0.35})`);
          }
        }
      }

      if (tick++ % 3 === 0) sparks.push({ i: (Math.random() * chars.length) | 0, life: 1 });
      sparks = sparks.filter((s) => {
        s.life -= 0.04;
        if (s.life <= 0) return false;
        glyph(s.i, `rgba(59,43,255,${s.life * 0.6})`);
        return true;
      });
    };

    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduce || !inView || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [scan, density]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
