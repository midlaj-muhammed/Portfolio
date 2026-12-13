"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const STAGE_QUERY = "(min-width: 1200px) and (min-aspect-ratio: 6/5)";

export default function StoryMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Restrained portrait drift on scroll + subtle pointer parallax on desktop.
      mm.add(`${STAGE_QUERY} and (prefers-reduced-motion: no-preference)`, () => {
        const hero = root.current?.querySelector<HTMLElement>("#top");
        const portrait = hero?.querySelector<HTMLElement>("[data-hero-portrait]");
        if (!hero || !portrait) return;
        gsap.to(portrait, {
          y: -24,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
        });

        const stage = portrait.querySelector<HTMLElement>(".hero-portrait-stage");
        if (!stage) return;
        const xTo = gsap.quickTo(stage, "x", { duration: 0.6, ease: "power3.out" });
        const yTo = gsap.quickTo(stage, "y", { duration: 0.6, ease: "power3.out" });
        const onMove = (e: PointerEvent) => {
          const rect = hero.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          xTo(nx * -16);
          yTo(ny * -12);
        };
        const onLeave = () => {
          xTo(0);
          yTo(0);
        };
        hero.addEventListener("pointermove", onMove);
        hero.addEventListener("pointerleave", onLeave);
        return () => {
          hero.removeEventListener("pointermove", onMove);
          hero.removeEventListener("pointerleave", onLeave);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} data-story>
      {children}
    </div>
  );
}
