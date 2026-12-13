"use client";

import { useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { readPlaneStatus, subscribePlane } from "@/lib/plane-events";

function Plane({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M30 16 3 5.5 8.2 16 3 26.5Z" fill="#fff" stroke="#ff7a45" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M30 16H8.2M8.2 16 5.6 22.4" fill="none" stroke="#ff7a45" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Footer plane mark; on the home page a plane glides out of the contact mailbox and lands here as you scroll. */
export function PlaneLanding() {
  const mark = useRef<HTMLSpanElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useGSAP(
    () => {
      const markEl = mark.current;
      const flyEl = flyer.current;
      const footer = markEl?.closest("footer");
      if (!markEl || !flyEl || !footer) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const render = (p: number) => {
          // The footer mounts before page content, so the mailbox origin is looked up on demand.
          const origin = document.querySelector<HTMLElement>("[data-plane-origin]");
          if (!origin || p <= 0.002 || p >= 0.998) {
            gsap.set(flyEl, { autoAlpha: 0 });
            gsap.set(markEl, { opacity: !origin || p >= 0.998 ? 1 : 0 });
            return;
          }
          const a = origin.getBoundingClientRect();
          const b = markEl.getBoundingClientRect();
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          // Leaves the mailbox door heading left, swoops, and arrives level so it settles as the mark.
          const P = [
            { x: a.left, y: a.top },
            { x: a.left - vw * 0.32, y: a.top + vh * 0.14 },
            { x: b.left + b.width / 2 - vw * 0.24, y: b.top + b.height / 2 },
            { x: b.left + b.width / 2, y: b.top + b.height / 2 },
          ];
          const t = gsap.parseEase("power1.inOut")(p);
          const u = 1 - t;
          const x = u ** 3 * P[0].x + 3 * u * u * t * P[1].x + 3 * u * t * t * P[2].x + t ** 3 * P[3].x;
          const y = u ** 3 * P[0].y + 3 * u * u * t * P[1].y + 3 * u * t * t * P[2].y + t ** 3 * P[3].y;
          const dx = 3 * u * u * (P[1].x - P[0].x) + 6 * u * t * (P[2].x - P[1].x) + 3 * t * t * (P[3].x - P[2].x);
          const dy = 3 * u * u * (P[1].y - P[0].y) + 6 * u * t * (P[2].y - P[1].y) + 3 * t * t * (P[3].y - P[2].y);
          gsap.set(flyEl, { x, y, rotation: (Math.atan2(dy, dx) * 180) / Math.PI, scale: 0.55 + 0.45 * t, autoAlpha: 1 });
          gsap.set(markEl, { opacity: 0 });
        };
        const st = ScrollTrigger.create({
          trigger: footer,
          start: "top bottom",
          end: "top top",
          refreshPriority: -1,
          onUpdate: (self) => render(self.progress),
          onRefresh: (self) => render(self.progress),
        });
        render(st.progress);
      });
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return (
    <>
      <span ref={mark} className="mx-auto block size-9 drop-shadow-[0_6px_14px_rgba(255,122,69,0.45)]">
        <Plane className="size-full" />
      </span>
      <div
        ref={flyer}
        aria-hidden="true"
        className="pointer-events-none invisible fixed left-0 top-0 z-[60] -ml-[18px] -mt-[18px] size-9 opacity-0 drop-shadow-[0_8px_16px_rgba(255,122,69,0.5)]"
      >
        <Plane className="size-full" />
      </div>
    </>
  );
}

export function FooterStatus() {
  const status = useSyncExternalStore(subscribePlane, readPlaneStatus, () => null);
  if (!status) return null;
  return (
    <div className="mt-6 flex justify-center">
      <p role="status" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/85 ring-1 ring-white/20 backdrop-blur-md">
        <span className="text-[#ffb38a]" aria-hidden="true">
          {status === "sent" ? "✓" : "✦"}
        </span>
        {status === "sent" ? "Message received. Thanks for writing." : "Your paper plane landed in my mailbox."}
      </p>
    </div>
  );
}
