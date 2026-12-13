"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

export default function Marquee({ items }: { items: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = track.current;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      let x = 0;
      let dir = -1;
      let boost = 0;
      let active = false;
      let half = el.scrollWidth / 2;
      const ro = new ResizeObserver(() => {
        half = el.scrollWidth / 2;
      });
      ro.observe(el);
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (active = self.isActive),
        onUpdate(self) {
          dir = self.direction === 1 ? -1 : 1;
          boost = Math.min(Math.abs(self.getVelocity()) / 200, 10);
        },
      });
      const setX = gsap.quickSetter(el, "x", "px");
      const tick = (_t: number, delta: number) => {
        if (!active || !half) return;
        boost *= 0.93;
        x += dir * (1 + boost) * delta * 0.06;
        x = gsap.utils.wrap(-half, 0, x);
        setX(x);
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        ro.disconnect();
        st.kill();
      };
    },
    { scope: root },
  );

  const row = (hidden: boolean) =>
    items.map((item, i) => (
      <span key={`${hidden}-${i}`} className="flex items-center" aria-hidden={hidden || undefined}>
        <span className="display px-[2vw] text-[clamp(3rem,9vw,9rem)]">{item}</span>
        <svg viewBox="0 0 24 24" className="size-[clamp(1.5rem,3.5vw,3.2rem)] text-accent" aria-hidden="true">
          <path fill="currentColor" d="M12 0c.6 6.6 5.4 11.4 12 12-6.6.6-11.4 5.4-12 12-.6-6.6-5.4-11.4-12-12C6.6 11.4 11.4 6.6 12 0Z" />
        </svg>
      </span>
    ));

  return (
    <div ref={root} className="overflow-hidden border-y border-line py-6 md:py-8">
      <div ref={track} className="flex w-max will-change-transform">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
