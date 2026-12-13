"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";

export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "splitting" | "done">("loading");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = window.requestAnimationFrame(() => setPhase("done"));
      return () => window.cancelAnimationFrame(id);
    }

    let raf = 0;
    let splitTimer = 0;
    let doneTimer = 0;
    let pageReady = document.readyState === "complete";
    const start = performance.now();
    const minDuration = 520;

    const onLoad = () => {
      pageReady = true;
    };
    if (!pageReady) window.addEventListener("load", onLoad, { once: true });

    const tick = (now: number) => {
      const elapsed = now - start;
      const target = pageReady || elapsed > 1300 ? 100 : Math.min(88, Math.round((elapsed / 1000) * 88));
      const eased = Math.min(100, Math.round((elapsed / minDuration) * 100));
      const next = Math.min(target, eased);

      setProgress(next);

      if (next >= 100 && (pageReady || elapsed > 1300)) {
        splitTimer = window.setTimeout(() => {
          setPhase("splitting");
          doneTimer = window.setTimeout(() => setPhase("done"), 760);
        }, 120);
        return;
      }

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("load", onLoad);
      window.cancelAnimationFrame(raf);
      window.clearTimeout(splitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  const splitting = phase === "splitting";

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] overflow-hidden ${splitting ? "pointer-events-none" : "pointer-events-auto"}`}
    >
      {/* Top Curtain */}
      <div
        className={`absolute inset-x-0 top-0 h-1/2 bg-white text-ink transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform ${
          splitting ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 100%, rgba(59, 43, 255, 0.1), transparent 55%), linear-gradient(to right, rgba(59, 43, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(59, 43, 255, 0.05) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 48px 48px, 48px 48px",
          }}
        />
        <div className="container-x relative flex h-full flex-col justify-between py-6 md:py-8">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            <span>SYS.INIT // {profile.city.toUpperCase()}</span>
            <span className="text-accent">{splitting ? "READY" : "LOADING"}</span>
          </div>
          <div className="flex items-end justify-between pb-4">
            <p className="display text-[clamp(1.75rem,4.2vw,3.8rem)] tracking-tight text-ink">
              {profile.name}
            </p>
            <span className="font-mono text-xs font-medium tabular-nums text-accent">
              {String(progress).padStart(3, "0")}%
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Curtain */}
      <div
        className={`absolute inset-x-0 bottom-0 h-1/2 bg-white text-ink transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform ${
          splitting ? "translate-y-full" : "translate-y-0"
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 0%, rgba(59, 43, 255, 0.1), transparent 55%), linear-gradient(to right, rgba(59, 43, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(59, 43, 255, 0.05) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 48px 48px, 48px 48px",
          }}
        />
        <div className="container-x relative flex h-full flex-col justify-between py-6 md:py-8">
          <div className="flex items-start justify-between pt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
            <span>{profile.role}</span>
            <span className="hidden sm:inline">{profile.focus.join(" · ")}</span>
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-muted/70">
            <span>PRODUCTION AI SYSTEMS</span>
            <span>© {profile.year}</span>
          </div>
        </div>
      </div>

      {/* Center Split Seam */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 transition-opacity duration-300 ${
          splitting ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="h-px w-full bg-accent/15" />
        <div
          className="absolute inset-x-0 top-0 h-[2px] -translate-y-1/2 origin-center bg-accent shadow-[0_0_16px_2px_rgba(59,43,255,0.45)] transition-transform duration-100"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>
    </div>
  );
}
