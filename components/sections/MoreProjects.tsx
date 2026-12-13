"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ArrowUpRight } from "@/components/ui/primitives";
import { githubProfile, moreProjects } from "@/content/projects";

export default function MoreProjects() {
  const root = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const move = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null>(null);

  useGSAP(
    () => {
      if (!preview.current) return;
      move.current = {
        x: gsap.quickTo(preview.current, "x", { duration: 0.6, ease: "power3" }),
        y: gsap.quickTo(preview.current, "y", { duration: 0.6, ease: "power3" }),
      };
    },
    { scope: root },
  );

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !root.current) return;
    const r = root.current.getBoundingClientRect();
    move.current?.x(e.clientX - r.left);
    move.current?.y(e.clientY - r.top);
  };

  const current = moreProjects.find((p) => p.title === active && p.image);

  return (
    <div ref={root} className="container-x relative pb-28 pt-8 md:pb-36" onPointerMove={onMove} onPointerLeave={() => setActive(null)}>
      <div className="flex items-end justify-between gap-6 border-b border-ink pb-4">
        <h3 className="label">More experiments</h3>
        <a href={githubProfile} target="_blank" rel="noopener noreferrer" className="label link-u">
          All 50+ repos on GitHub ↗
        </a>
      </div>
      <ul data-reveal="stagger">
        {moreProjects.map((p) => (
          <li key={p.title} className="border-b border-line">
            <a
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              onPointerEnter={() => setActive(p.title)}
              onFocus={() => setActive(p.title)}
              className="group grid grid-cols-12 items-baseline gap-3 py-5 transition-colors md:py-6"
            >
              <span className="col-span-9 text-[clamp(1.3rem,2.4vw,2.2rem)] font-semibold leading-tight tracking-tight transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-3 md:col-span-4">
                {p.title}
              </span>
              <span className="col-span-12 order-last text-muted md:order-none md:col-span-5">{p.summary}</span>
              <span className="hidden font-mono text-xs text-muted md:col-span-2 md:block">{p.stack}</span>
              <span className="col-span-3 flex items-center justify-end gap-2 font-mono text-xs md:col-span-1">
                {p.year}
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </a>
          </li>
        ))}
      </ul>

      <div
        ref={preview}
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 z-10 hidden w-[300px] -translate-x-1/2 -translate-y-[115%] overflow-hidden rounded-xl border border-line bg-card shadow-2xl transition-[opacity,scale] duration-300 lg:block ${
          current ? "scale-100 opacity-100" : "scale-75 opacity-0"
        }`}
      >
        {moreProjects
          .filter((p) => p.image)
          .map((p) => (
            <Image
              key={p.title}
              src={p.image!}
              alt=""
              width={600}
              height={375}
              sizes="300px"
              loading="lazy"
              className={`aspect-[16/10] w-full object-cover object-top ${current?.title === p.title ? "block" : "hidden"}`}
            />
          ))}
      </div>
    </div>
  );
}
