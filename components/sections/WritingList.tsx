"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { ArrowRight } from "@/components/ui/primitives";

export type WritingItem = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
  minutes: number;
  lead: string;
};

export default function WritingList({ items }: { items: WritingItem[] }) {
  const card = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<WritingItem | null>(null);

  useEffect(() => {
    const el = card.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;
    gsap.set(el, { xPercent: 8, yPercent: -50 });
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    const move = (e: PointerEvent) => {
      // keep the card inside the viewport on the right edge
      const w = el.offsetWidth;
      const x = Math.min(e.clientX + 24, window.innerWidth - w * 1.08 - 16);
      xTo(x);
      yTo(e.clientY);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    gsap.to(el, {
      opacity: active ? 1 : 0,
      scale: active ? 1 : 0.94,
      duration: 0.3,
      ease: "expo.out",
      overwrite: "auto",
    });
  }, [active]);

  return (
    <>
      <ul
        data-reveal="stagger"
        className="group/list mt-14 border-t border-ink"
        onPointerLeave={() => setActive(null)}
      >
        {items.map((p) => (
          <li
            key={p.slug}
            className="border-b border-line"
          >
            <Link
              href={`/blog/${p.slug}`}
              data-cursor="Read"
              onPointerEnter={() => setActive(p)}
              onFocus={() => setActive(p)}
              onBlur={() => setActive(null)}
              className="group grid gap-3 transition-opacity duration-300 group-hover/list:opacity-35 hover:!opacity-100 focus-visible:!opacity-100 py-7 md:grid-cols-12 md:items-start md:gap-6 md:py-9"
            >
              <span className="label pt-2 text-muted md:col-span-2">
                {p.date}
              </span>
              <span className="md:col-span-6">
                <span className="block text-[clamp(1.4rem,2.6vw,2.4rem)] font-semibold leading-tight tracking-tight transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-3">
                  {p.title}
                </span>
                <span className="mt-3 block max-w-[52ch] text-sm leading-relaxed text-muted transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-3 md:text-base">
                  {p.excerpt}
                </span>
              </span>
              <span className="flex flex-wrap gap-2 pt-2 md:col-span-3">
                {p.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-ink/15 px-3 py-1 text-xs"
                  >
                    {t}
                  </span>
                ))}
              </span>
              <span className="flex items-center justify-between gap-2 pt-2 font-mono text-xs text-muted md:col-span-1 md:justify-end">
                {p.minutes} min
                <ArrowRight className="size-4 transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {
        <div
          ref={card}
          aria-hidden="true"
          className="pointer-events-none fixed [@media(hover:none)]:hidden left-0 top-0 z-[60] w-72 rounded-2xl border border-ink/10 bg-card p-5 opacity-0 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.35)]"
        >
          {active && (
            <>
              <p className="label text-muted">
                {active.date} · {active.minutes} min
              </p>
              <p className="mt-3 line-clamp-5 text-sm leading-relaxed">
                {active.lead}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {active.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] text-paper"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      }
    </>
  );
}
