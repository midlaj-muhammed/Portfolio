"use client";

import Image from "next/image";
import { asset } from "@/lib/asset";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

export default function HeroPortraitLens() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);
  const [locked, setLocked] = useState(false);
  const [coords, setCoords] = useState({ x: "50%", y: "42%" });

  const updateCoords = (e: PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(2)}%`;
    const y = `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(2)}%`;
    setCoords({ x, y });
  };

  const radius = locked ? "150%" : hovering ? "135px" : "0px";

  return (
    <div
      ref={frameRef}
      data-cursor={locked ? "Editorial" : "X-Ray"}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") {
          updateCoords(e);
          setHovering(true);
        }
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") updateCoords(e);
      }}
      onPointerLeave={() => setHovering(false)}
      className="hero-portrait-stage relative aspect-[871/1200] w-full overflow-hidden rounded-[4px] border border-line bg-paper-2 shadow-[0_24px_48px_-20px_rgba(13,13,11,0.22)]"
    >
      {/* Base editorial portrait */}
      <Image
        src={asset("/images/portrait.webp")}
        alt="Portrait of Muhammed Midlaj"
        width={871}
        height={1200}
        preload
        sizes="(min-width: 900px) 33vw, (min-width: 600px) 38vw, 68vw"
        className="h-full w-full object-cover object-top"
      />

      {/* Revealed X-Ray / System Lens layer */}
      <div
        aria-hidden="true"
        style={
          {
            "--lx": coords.x,
            "--ly": coords.y,
            "--lr": radius,
            clipPath: "circle(var(--lr) at var(--lx) var(--ly))",
            transition: hovering && !locked ? "clip-path 120ms ease-out" : "clip-path 480ms var(--ease-expo)",
          } as CSSProperties
        }
        className="pointer-events-none absolute inset-0 bg-[#0d0d18]"
      >
        {/* Subtle blueprint grid */}
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(59,43,255,0.32) 1px, transparent 1px), linear-gradient(to bottom, rgba(59,43,255,0.32) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Cobalt glow + halftone behind cutout */}
        <div className="absolute inset-0" data-hero-glow>
          <div className="watercolor absolute -left-[20%] top-[8%] h-[80%] w-[140%] opacity-90" />
          <div className="halftone-violet absolute -left-[4%] top-[18%] h-[62%] w-[112%] opacity-95" />
        </div>

        {/* System telemetry tags */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-paper/75">
          <span className="rounded-full border border-accent/60 bg-accent/25 px-2 py-0.5 text-paper">
            SYS // PROD
          </span>
          <span>RAG · VOICE · AGENTS</span>
        </div>

        {/* Cutout subject */}
        <Image
          src={asset("/images/portrait-cutout.webp")}
          alt=""
          width={871}
          height={1200}
          sizes="(min-width: 900px) 33vw, (min-width: 600px) 38vw, 68vw"
          className="relative h-full w-full object-cover object-top drop-shadow-[0_12px_28px_rgba(59,43,255,0.45)]"
        />
      </div>

      {/* Tap / keyboard toggle for touch & accessibility */}
      <button
        type="button"
        onClick={() => setLocked((v) => !v)}
        aria-pressed={locked}
        className="absolute bottom-3 right-3 z-10 rounded-full border border-paper/25 bg-ink/75 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-paper backdrop-blur-md transition-colors hover:border-accent hover:bg-accent"
      >
        {locked ? "Editorial" : "System view"}
      </button>
    </div>
  );
}
