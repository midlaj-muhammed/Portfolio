"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import ProjectVisual from "@/components/ui/ProjectVisual";
import { ArrowRight, ArrowUpRight, SectionLabel } from "@/components/ui/primitives";
import { projects } from "@/content/projects";

type Pt = { x: number; y: number };
type Sample = Pt & { len: number };

// Smooth path with flat tangents at each point (horizontal layout) or vertical tangents (stacked layout).
const curve = (pts: Pt[], vertical: boolean) =>
  pts.reduce((d, p, i) => {
    if (i === 0) return `M${p.x},${p.y}`;
    const a = pts[i - 1];
    const c1 = vertical ? `${a.x},${(a.y + p.y) / 2}` : `${(a.x + p.x) / 2},${a.y}`;
    const c2 = vertical ? `${p.x},${(a.y + p.y) / 2}` : `${(a.x + p.x) / 2},${p.y}`;
    return `${d} C${c1} ${c2} ${p.x},${p.y}`;
  }, "");

export default function Work() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const basePath = useRef<SVGPathElement>(null);
  const trailPath = useRef<SVGPathElement>(null);
  const trailClip = useRef<SVGRectElement>(null);
  const origin = useRef<SVGGElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const clipId = useId().replaceAll(":", "");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 1024px)", motion: "(prefers-reduced-motion: no-preference)" }, (context) => {
        const { desktop, motion } = context.conditions ?? {};
        const el = track.current;
        const svgEl = svg.current;
        const base = basePath.current;
        const trail = trailPath.current;
        const clip = trailClip.current;
        const ring = origin.current;
        const planeEl = plane.current;
        if (!motion || !el || !svgEl || !base || !trail || !clip || !ring || !planeEl) return;

        let samples: Sample[] = [];
        let total = 0;
        const flight = { len: 0 };
        let distance = 0;
        let viewportWidth = 0;
        let viewportHeight = 0;
        let mobileStart = 0;
        let scrollProgress = 0;
        const originalPlaneTransform = planeEl.style.transform;
        gsap.set(el, { willChange: "transform" });
        gsap.set(planeEl, { willChange: "transform", force3D: true });

        const build = () => {
          const cards = gsap.utils.toArray<HTMLElement>("[data-card]", el);
          const intro = el.querySelector<HTMLElement>("[data-intro]");
          if (!cards.length || !intro) return;
          const last = cards[cards.length - 1];
          viewportWidth = window.innerWidth;
          viewportHeight = window.innerHeight;
          distance = Math.max(0, el.scrollWidth - viewportWidth);
          mobileStart = desktop ? 0 : el.getBoundingClientRect().top + window.scrollY;
          let W: number;
          let H: number;
          const pts: Pt[] = [];
          if (desktop) {
            W = el.scrollWidth;
            H = el.offsetHeight;
            const peak = Math.max(Math.min(...cards.map((c) => c.offsetTop)) - 34, 16);
            const valley = Math.min(Math.max(...cards.map((c) => c.offsetTop + c.offsetHeight)) + 30, H - 16);
            pts.push({ x: intro.offsetLeft + intro.offsetWidth * 0.62, y: H * 0.86 });
            cards.forEach((c, i) => pts.push({ x: c.offsetLeft + c.offsetWidth / 2, y: i % 2 ? valley : peak }));
            const right = last.offsetLeft + last.offsetWidth;
            pts.push({ x: right + (W - right) * 0.6, y: (cards.length - 1) % 2 ? valley : peak });
          } else {
            W = el.clientWidth;
            H = el.offsetHeight;
            const left = Math.max(cards[0].offsetLeft / 2, 6);
            pts.push({ x: left, y: intro.offsetTop + intro.offsetHeight + 12 });
            cards.forEach((c, i) => pts.push({ x: i % 2 ? left : W - left, y: c.offsetTop + c.offsetHeight / 2 }));
            pts.push({ x: W / 2, y: Math.min(last.offsetTop + last.offsetHeight + 56, H - 8) });
          }

          const d = curve(pts, !desktop);
          svgEl.setAttribute("viewBox", `0 0 ${W} ${H}`);
          svgEl.style.width = `${W}px`;
          svgEl.style.height = `${H}px`;
          [base, trail].forEach((p) => p.setAttribute("d", d));
          clip.setAttribute("width", String(desktop ? 0 : W));
          clip.setAttribute("height", String(desktop ? H : 0));
          total = base.getTotalLength();
          const n = Math.max(80, Math.ceil(total / 6));
          samples = Array.from({ length: n + 1 }, (_, i) => {
            const len = (i / n) * total;
            const p = base.getPointAtLength(len);
            return { len, x: p.x, y: p.y };
          });
          const mark = pts[desktop ? 1 : 0];
          ring.setAttribute("transform", `translate(${mark.x} ${mark.y})`);
          svgEl.style.visibility = planeEl.style.visibility = "visible";
          flight.len = Math.min(flight.len, total);
          render();
        };

        const at = (len: number) => {
          const step = total / (samples.length - 1);
          const i = Math.min(samples.length - 2, Math.max(0, Math.floor(len / step)));
          const a = samples[i];
          const b = samples[i + 1];
          const f = Math.min(1, Math.max(0, (len - a.len) / step));
          return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
        };

        // Paths are monotonic along the scroll axis, so a binary search maps screen position to path length.
        const lenAt = (axis: "x" | "y", v: number) => {
          if (samples.length < 2) return 0;
          if (v <= samples[0][axis]) return 0;
          let lo = 0;
          let hi = samples.length - 1;
          if (v >= samples[hi][axis]) return total;
          while (hi - lo > 1) {
            const mid = (lo + hi) >> 1;
            if (samples[mid][axis] < v) lo = mid;
            else hi = mid;
          }
          const a = samples[lo];
          const b = samples[hi];
          return a.len + (b.len - a.len) * ((v - a[axis]) / (b[axis] - a[axis] || 1));
        };

        const render = () => {
          if (!samples.length) return;
          const p = at(flight.len);
          planeEl.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.angle}deg)`;
          // Both path layouts are monotonic on their scroll axis. A rectangular
          // clip reveals the same dots without repainting a full-track SVG mask.
          clip.setAttribute(desktop ? "width" : "height", String(Math.max(0, desktop ? p.x : p.y)));
        };

        // Initialize geometry and callbacks before ScrollTrigger can update
        // during construction or a breakpoint refresh.
        build();
        const updateFlight = (p: number) => {
          scrollProgress = p;
          flight.len = desktop
            ? lenAt("x", p * distance + viewportWidth * (0.3 + 0.55 * p))
            : lenAt("y", window.scrollY + viewportHeight * 0.55 - mobileStart);
          render();
          if (progress.current) progress.current.style.transform = `scaleX(${p})`;
        };

        if (desktop) {
          gsap.to(el, {
            x: () => -distance,
            ease: "none",
            onUpdate: function () { updateFlight(this.progress()); },
            scrollTrigger: {
              trigger: section.current,
              start: "top top",
              end: () => `+=${distance}`,
              pin: true,
              // Match Path's glide; the tween's onUpdate keeps flight and trail in sync.
              scrub: 0.65,
              invalidateOnRefresh: true,
              anticipatePin: 1,
              onRefreshInit: build,
            },
          });
        } else {
          ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onUpdate: (self) => updateFlight(self.progress) });
        }

        const onRefresh = () => {
          build();
          updateFlight(scrollProgress);
        };
        updateFlight(0);
        ScrollTrigger.addEventListener("refresh", onRefresh);
        return () => {
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          svgEl.style.visibility = planeEl.style.visibility = "";
          planeEl.style.transform = originalPlaneTransform;
        };
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section id="work" ref={section} className="relative overflow-hidden lg:h-[100svh] motion-reduce:lg:h-auto">
      <div ref={track} className="relative flex flex-col gap-20 py-24 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-[6vw] lg:py-0 lg:pl-[4vw] lg:pr-[8vw] motion-reduce:lg:w-full motion-reduce:lg:flex-col motion-reduce:lg:py-24">
        <svg ref={svg} className="pointer-events-none invisible absolute left-0 top-0 z-0 overflow-visible" aria-hidden="true">
          <defs>
            <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
              <rect ref={trailClip} x="0" y="0" width="0" height="0" />
            </clipPath>
          </defs>
          <path ref={basePath} fill="none" stroke="rgb(13 13 11 / 0.2)" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0.1 7" />
          <path
            ref={trailPath}
            fill="none"
            stroke="#ff7a45"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="0.1 7"
            clipPath={`url(#${clipId})`}
          />
          <g ref={origin}>
            <circle r="7" fill="#eeede8" stroke="#ff7a45" strokeWidth="1.6" />
            <circle r="2.6" fill="#ff7a45" />
          </g>
        </svg>
        <div
          ref={plane}
          className="pointer-events-none invisible absolute left-0 top-0 z-20 -ml-4 -mt-4 size-8 drop-shadow-[0_6px_8px_rgba(255,122,69,0.35)]"
          aria-hidden="true"
        >
          <svg viewBox="0 0 32 32" className="size-full">
            <path d="M30 16 3 5.5 8.2 16 3 26.5Z" fill="#fff" stroke="#ff7a45" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M30 16H8.2M8.2 16 5.6 22.4" fill="none" stroke="#ff7a45" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div data-intro className="container-x relative z-10 flex shrink-0 flex-col justify-between gap-10 lg:h-[78vh] lg:w-[34vw] lg:px-0">
          <SectionLabel index="02">Selected work</SectionLabel>
          <div>
            <h2 className="display text-[clamp(4rem,8.5vw,10rem)]">
              Things I
              <br />
              shipped
            </h2>
            <p className="mt-6 max-w-[38ch] text-lg text-muted">
              Six shipped projects across AI, security, search, mobile and realtime systems. Every card opens the live product.
            </p>
          </div>
          <p className="label hidden text-muted lg:block motion-reduce:lg:hidden">Scroll →</p>
        </div>

        {projects.map((p, i) => (
          <article key={p.slug} className="container-x shrink-0 lg:w-[min(56vw,calc(58vh*1.6))] lg:px-0">
            <div
              data-card
              className="relative z-10 rounded-[22px] bg-card p-2.5 shadow-[0_30px_60px_-36px_rgba(13,13,11,0.35)] ring-1 ring-ink/5 sm:p-3"
            >
            <a
              href={p.live ?? p.repo}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="Visit ↗"
              className="group block"
              aria-label={`Open ${p.title} live`}
            >
              <div className="overflow-hidden rounded-[14px]">
                <ProjectVisual
                  project={p}
                  sizes="(min-width: 1024px) 56vw, 92vw"
                  className="transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[0.985]"
                />
              </div>
            </a>
            <div className="mt-5 grid grid-cols-12 items-start gap-4 px-1.5 pb-1.5 sm:px-2 sm:pb-2">
              <span className="label col-span-2 pt-2 text-muted tabular-nums md:col-span-1">0{i + 1}</span>
              <div className="col-span-10 md:col-span-7">
                <p className="label text-accent">
                  {p.kicker} · {p.year}
                </p>
                <h3 className="mt-1.5 text-[clamp(1.8rem,3vw,3rem)] font-semibold leading-none tracking-tight">
                  <Link href={`/work/${p.slug}`} className="link-u" data-cursor="Read">
                    {p.title}
                  </Link>
                </h3>
                <p className="mt-3 max-w-[48ch] text-muted">{p.summary}</p>
              </div>
              <div className="col-span-12 flex flex-wrap gap-2 md:col-span-4 md:justify-end">
                {p.live && (
                  <a
                    href={p.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-medium text-paper transition-colors hover:bg-accent"
                  >
                    {p.liveLabel ?? "Live"} <ArrowUpRight className="size-3.5" />
                  </a>
                )}
                <a
                  href={p.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-4 py-2 text-xs font-medium transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  Code <ArrowUpRight className="size-3.5" />
                </a>
                <Link
                  href={`/work/${p.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-4 py-2 text-xs font-medium transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  Case study <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
            </div>
          </article>
        ))}
      </div>

      <div className="absolute inset-x-[4vw] bottom-6 hidden h-px bg-line lg:block motion-reduce:lg:hidden" aria-hidden="true">
        <div ref={progress} className="h-full origin-left scale-x-0 bg-ink" />
      </div>
    </section>
  );
}
