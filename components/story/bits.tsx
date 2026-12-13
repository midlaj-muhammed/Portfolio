import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import GlyphField from "@/components/motion/GlyphField";
import { LocalTime } from "@/components/ui/client-bits";
import { profile } from "@/content/profile";

const U = 16.72;
export const cq = (px: number) => `${px / U}cqw`;

/** Stage placement in 1672×941 reference pixels (+ optional build step). Applied only at the `stage:` breakpoint via POS/W/H. */
export function at(x: number, y: number, w?: number, h?: number, n?: number) {
  const s: Record<string, string | number> = { "--x": cq(x), "--y": cq(y) };
  if (w !== undefined) s["--w"] = cq(w);
  if (h !== undefined) s["--h"] = cq(h);
  if (n !== undefined) s["--n"] = n;
  return s as CSSProperties;
}

export const POS = "stage:absolute stage:left-(--x) stage:top-(--y)";
export const W = "stage:w-(--w)";
export const H = "stage:h-(--h)";
export const MINH = "stage:min-h-(--h)";

export function StagePanel({ id, label, children, className = "" }: { id: string; label: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} data-panel aria-label={label} className={`relative overflow-hidden bg-cream stage:h-svh ${className}`}>
      <GlyphField density={0.09} className="pointer-events-none absolute inset-0 size-full" />
      <div data-stage className="relative stage:absolute stage:inset-0 stage:flex stage:items-center stage:justify-center">
        <div className="relative mx-auto max-w-[680px] px-5 pb-24 pt-28 sm:px-8 stage:aspect-video stage:w-[min(100vw,177.78svh)] stage:max-w-none stage:p-0 stage:@container">
          {children}
        </div>
      </div>
      <div data-dim className="pointer-events-none absolute inset-0 z-40 bg-ink opacity-0" aria-hidden="true" />
    </section>
  );
}

export function MetaRow({ x, y, stacked = false }: { x: number; y: number; stacked?: boolean }) {
  return (
    <div
      className="label mb-8 flex items-start justify-between gap-6 text-[10.5px] text-muted stage:absolute stage:left-(--x) stage:right-(--x) stage:top-(--y) stage:mb-0 stage:fs-12.5"
      style={at(x, y)}
    >
      <span className="tracking-[0.12em]">
        [ {profile.role} ] · {profile.focus.join(" · ")}
      </span>
      <span className={`hidden text-right tracking-[0.12em] md:block ${stacked ? "stage:fs-11.5" : ""}`}>
        {profile.location}
        {stacked ? <br /> : " · "}
        <LocalTime />
      </span>
    </div>
  );
}

const withStep = (style: CSSProperties | undefined, n: number | undefined) =>
  n === undefined ? style : ({ ...style, "--n": n } as CSSProperties);

/** One-line mono runtime chip. */
export function Chip({ children, className = "", style, n, stageOnly = false }: { children: ReactNode; className?: string; style?: CSSProperties; n?: number; stageOnly?: boolean }) {
  return (
    <span
      data-build={n === undefined ? undefined : ""}
      style={withStep(style, n)}
      className={`z-[3] ${stageOnly ? "hidden stage:inline-flex" : "inline-flex"} w-max items-center gap-[0.8em] whitespace-nowrap rounded-full bg-card/90 px-[1.05em] py-[0.75em] font-mono text-[11px] leading-none text-ink-2 shadow-[0_10px_26px_-16px_rgba(13,13,11,0.45)] ring-1 ring-line backdrop-blur-sm stage:fs-11.5 ${className}`}
    >
      <span className="size-[0.62em] shrink-0 rounded-full bg-accent" />
      {children}
    </span>
  );
}

/** Two-line note chip (title + mono detail). */
export function Note({
  title,
  children,
  className = "",
  style,
  n,
  node,
  stageOnly = false,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  n?: number;
  node?: string;
  stageOnly?: boolean;
}) {
  return (
    <span
      data-build={n === undefined ? undefined : ""}
      data-node={node}
      style={withStep(style, n)}
      className={`z-[3] ${stageOnly ? "hidden stage:flex" : "flex"} w-max items-center gap-[1em] rounded-[10px] bg-card/95 px-[1.15em] py-[0.9em] text-[11px] leading-tight shadow-[0_12px_28px_-18px_rgba(13,13,11,0.5)] ring-1 ring-line backdrop-blur-sm stage:rounded-[0.6cqw] stage:fs-11.5 ${className}`}
    >
      <span className="size-[0.62em] shrink-0 rounded-full bg-accent" />
      <span>
        <span className="block font-semibold text-ink">{title}</span>
        <span className="mt-[0.4em] block font-mono text-[0.88em] text-muted">{children}</span>
      </span>
    </span>
  );
}

export function Tile({ icon: Icon, className = "", round = false, solid = false }: { icon: LucideIcon; className?: string; round?: boolean; solid?: boolean }) {
  return (
    <span
      className={`grid shrink-0 place-items-center ${solid ? "bg-accent text-white" : "bg-lilac text-accent"} ${
        round ? "rounded-full" : "rounded-[10px] stage:rounded-[0.6cqw]"
      } ${className}`}
    >
      <Icon className="size-[52%]" strokeWidth={1.9} />
    </span>
  );
}

export const CARD = "relative z-[2] rounded-[12px] bg-card ring-1 ring-line shadow-[0_18px_40px_-30px_rgba(13,13,11,0.5)] stage:rounded-[0.8cqw]";

export function Cross({ x, y, blue = false }: { x: number; y: number; blue?: boolean }) {
  return (
    <svg
      viewBox="0 0 10 10"
      className={`pointer-events-none absolute hidden size-[0.75cqw] stage:block ${blue ? "text-accent" : "text-ink/30"}`}
      style={{ left: cq(x - 6), top: cq(y - 6) }}
      aria-hidden="true"
    >
      <path d="M5 0v10M0 5h10" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function Ring({ cx, cy, r, className = "" }: { cx: number; cy: number; r: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-ring
      className={`pointer-events-none absolute hidden rounded-full border border-ink/[0.08] stage:block ${className}`}
      style={{ left: cq(cx - r), top: cq(cy - r), width: cq(2 * r), height: cq(2 * r) }}
    />
  );
}

/** Numbered pipeline caption: "2 ↗ CHUNKING" + description. */
export function Caption({ n, title, children, className = "", style, step }: { n: number; title: string; children: ReactNode; className?: string; style?: CSSProperties; step?: number }) {
  return (
    <div data-build="" style={withStep(style, step ?? n)} className={`z-[2] ${className}`}>
      <p className="flex items-baseline gap-[0.5em] font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-ink stage:fs-12.5">
        <span className="text-[1.45em] font-semibold text-accent">{n}</span>
        <span className="-ml-[0.25em] text-[0.75em] text-muted">↗</span>
        {title}
      </p>
      <p className="mt-[0.4em] pl-[2.1em] text-[11px] leading-snug text-muted stage:fs-11">{children}</p>
    </div>
  );
}

/** Fading pixel bar under section titles. */
export function PixelBar({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <span className={`flex gap-[5px] stage:gap-[0.45cqw] ${className}`} style={style} aria-hidden="true">
      {[1, 0.82, 0.66, 0.5, 0.36, 0.24, 0.14, 0.07].map((o) => (
        <span key={o} className="size-[7px] bg-accent stage:size-[0.45cqw]" style={{ opacity: o }} />
      ))}
    </span>
  );
}
