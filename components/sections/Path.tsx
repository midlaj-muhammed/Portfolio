"use client";

import { useId, useRef } from "react";
import { SectionLabel } from "@/components/ui/primitives";
import { achievements, certifications, education, pathStops } from "@/content/experience";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/components/motion/SmoothScroll";
import PathArt from "./PathArt";
import "./Path.css";

export default function Path() {
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const curve = useRef<SVGPathElement>(null);
  const completed = useRef<SVGPathElement>(null);
  const clip = useRef<SVGRectElement>(null);
  const plane = useRef<SVGGElement>(null);
  const railFill = useRef<SVGRectElement>(null);
  const id = useId().replaceAll(":", "");

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1100px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)", () => {
      const view = viewport.current!;
      const stageEl = stage.current!;
      const trackEl = track.current!;
      const svgEl = svg.current!;
      const pathEl = curve.current!;
      const slides = Array.from(trackEl.querySelectorAll<HTMLElement>("[data-slide]"));
      const nodes = Array.from(view.querySelectorAll<HTMLAnchorElement>("[data-pnode]"));
      const rings = Array.from(svgEl.querySelectorAll<SVGCircleElement>("[data-ring]"));
      const playhead = { progress: 0 };
      const steps = slides.length - 1;
      let width = 0;
      let lengths: number[] = [];
      let totalLength = 0;

      const measure = () => {
        width = slides[0].offsetWidth;
        const height = stageEl.clientHeight;
        const nodesXY = slides.map((slide, i) => {
          const badge = slide.querySelector<HTMLElement>("[data-range]")!.getBoundingClientRect();
          const box = slide.getBoundingClientRect();
          return { x: i * width + badge.left - box.left - 25, y: badge.top - box.top + badge.height / 2 };
        });
        let d = `M ${nodesXY[0].x} ${nodesXY[0].y}`;
        nodesXY.slice(1).forEach((node, i) => {
          const prev = nodesXY[i];
          const mid = (prev.x + node.x) / 2;
          const low = height - 30;
          d += ` C ${prev.x + width * 0.2} ${prev.y}, ${mid - width * 0.18} ${low}, ${mid} ${low}`;
          d += ` C ${mid + width * 0.18} ${low}, ${node.x - width * 0.2} ${node.y}, ${node.x} ${node.y}`;
        });
        svgEl.setAttribute("width", String(width * slides.length));
        svgEl.setAttribute("height", String(height));
        svgEl.setAttribute("viewBox", `0 0 ${width * slides.length} ${height}`);
        pathEl.setAttribute("d", d);
        completed.current!.setAttribute("d", d);
        clip.current!.setAttribute("height", String(height));
        totalLength = pathEl.getTotalLength();
        lengths = nodesXY.map((node, i) => {
          rings[i].setAttribute("cx", String(node.x));
          rings[i].setAttribute("cy", String(node.y));
          // This curve is monotonic in x; locate the exact milestone on it.
          let lo = 0;
          let hi = totalLength;
          for (let k = 0; k < 24; k++) {
            const mid = (lo + hi) / 2;
            if (pathEl.getPointAtLength(mid).x < node.x) lo = mid;
            else hi = mid;
          }
          return i === steps ? totalLength : lo;
        });
      };

      const render = () => {
        const position = playhead.progress * steps;
        const index = Math.min(steps - 1, Math.floor(position));
        const length = gsap.utils.interpolate(lengths[index], lengths[index + 1], position - index);
        const point = pathEl.getPointAtLength(length);
        const before = pathEl.getPointAtLength(Math.max(0, length - 2));
        const after = pathEl.getPointAtLength(Math.min(totalLength, length + 2));
        const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
        gsap.set([trackEl, svgEl], { x: -position * width });
        plane.current!.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${angle})`);
        clip.current!.setAttribute("width", String(point.x));
        railFill.current!.setAttribute("width", String(playhead.progress * 800));
        slides.forEach((slide, i) => {
          gsap.set(slide, { opacity: Math.max(0.32, 1 - Math.abs(position - i) * 0.68) });
          const active = i === Math.round(position);
          nodes[i].dataset.on = String(i <= position + 0.001);
          nodes[i].setAttribute("aria-current", active ? "step" : "false");
          rings[i].setAttribute("fill", i <= position + 0.001 ? "var(--color-accent)" : "var(--color-paper)");
        });
      };

      measure();
      render();
      // One smoothed playhead controls the track, plane, trail, and navigation.
      const animation = gsap.to(playhead, {
        progress: 1,
        ease: "none",
        onUpdate: render,
        scrollTrigger: {
          id: "career-path",
          trigger: view,
          start: "top top",
          end: () => `+=${steps * window.innerHeight * 0.85}`,
          pin: true,
          scrub: 0.65,
          invalidateOnRefresh: true,
          onRefresh: () => { measure(); render(); },
        },
      });
      const st = animation.scrollTrigger!;
      const navigate = (event: MouseEvent) => {
        event.preventDefault();
        // Lenis' document-level anchor handler would otherwise replace this target.
        event.stopPropagation();
        const index = Number((event.currentTarget as HTMLElement).dataset.pnode);
        scrollToTarget(st.start + index / steps * (st.end - st.start));
      };
      nodes.forEach((node) => node.addEventListener("click", navigate));
      return () => {
        nodes.forEach((node) => {
          node.removeEventListener("click", navigate);
          node.removeAttribute("aria-current");
          delete node.dataset.on;
        });
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section id="path" ref={root} className="path-timeline relative bg-paper text-ink">
      <div ref={viewport} className="viewport">
        <header className="container-x">
          <SectionLabel index="03">Path</SectionLabel>
          <h2 className="display mt-6 text-[clamp(2.8rem,7vw,6.5rem)]">The path so far</h2>
          <p className="mt-4 text-muted">Building AI systems. Learning along the way.</p>
        </header>
        <div ref={stage} className="stage">
          <svg ref={svg} aria-hidden="true" className="curve">
            <defs><clipPath id={`${id}-trail`}><rect ref={clip} x="0" y="0" width="0" height="0" /></clipPath></defs>
            <path ref={curve} fill="none" stroke="var(--color-muted)" strokeOpacity="0.35" strokeWidth="1.7" strokeDasharray="1 7" strokeLinecap="round" />
            <path ref={completed} fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" clipPath={`url(#${id}-trail)`} />
            {pathStops.map((stop) => <circle key={stop.art} data-ring r="6" fill="var(--color-paper)" stroke="var(--color-accent)" strokeWidth="1.5" />)}
            <g ref={plane}>
              <path d="M18 0L-14-12-7 0-14 12Z" fill="var(--color-card)" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M18 0L-7 0-14 12Z" fill="var(--color-lilac)" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
            </g>
          </svg>
          <ol ref={track} className="track">
            {pathStops.map((stop, i) => (
              <li key={stop.art} id={`path-stop-${i}`} data-slide className="slide">
                <span className="year" aria-hidden="true">{stop.ghost}</span>
                <div className="art"><PathArt kind={stop.art} /></div>
                <div className="copy">
                  <span data-range className="inline-block rounded-full bg-ink px-3 py-1.5 font-mono text-xs text-paper">{stop.range}</span>
                  <h3 className="mt-4 text-[clamp(1.6rem,2.6vw,2.8rem)] font-semibold leading-[1.08] tracking-tight text-balance">{stop.title}</h3>
                  <p className="mt-2 font-medium text-accent">{stop.org}</p>
                  <p className="mt-4 leading-relaxed text-ink-2">{stop.blurb}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {stop.tags.map((tag) => <li key={tag} className="rounded-full border border-line bg-card px-3 py-1 text-xs">{tag}</li>)}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <nav className="navigation" aria-label="Career milestones">
          <div className="rail">
            <svg aria-hidden="true" viewBox="0 0 1000 2" preserveAspectRatio="none" className="railLine">
              <defs><clipPath id={`${id}-rail`}><rect ref={railFill} x="100" y="-2" width="0" height="6" /></clipPath></defs>
              <path d="M100 1H900" stroke="var(--color-muted)" strokeOpacity="0.4" strokeWidth="1.8" strokeDasharray="0.1 4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <path d="M100 1H900" stroke="var(--color-accent)" strokeWidth="1.8" strokeDasharray="0.1 4" strokeLinecap="round" vectorEffect="non-scaling-stroke" clipPath={`url(#${id}-rail)`} />
            </svg>
            {pathStops.map((stop, i) => (
              <a key={stop.art} href={`#path-stop-${i}`} data-pnode={i} className="node" aria-label={`${stop.title}, ${stop.org}, ${stop.range}`}>
                <span className="halo"><span className="dot" /></span>
                <span>{stop.label}</span>
              </a>
            ))}
          </div>
        </nav>
      </div>
      <div className="container-x grid gap-12 pb-24 pt-16 md:grid-cols-3 md:gap-8">
        <div>
          <h3 className="label text-muted">Education</h3>
          <ul className="mt-5 space-y-6">{education.map((e) => <li key={e.title}><p className="font-semibold">{e.title}</p><p className="text-ink-2">{e.org}</p><p className="mt-1 font-mono text-xs text-muted">{e.period} · {e.note}</p></li>)}</ul>
        </div>
        <div><h3 className="label text-muted">Certifications</h3><ul className="mt-5 space-y-2">{certifications.map((c) => <li key={c} className="border-b border-line pb-2">{c}</li>)}</ul></div>
        <div><h3 className="label text-muted">Wins</h3><ul className="mt-5 space-y-2">{achievements.map((a) => <li key={a} className="border-b border-line pb-2">{a}</li>)}</ul></div>
      </div>
    </section>
  );
}
