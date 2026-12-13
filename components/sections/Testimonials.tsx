"use client";

import { useRef } from "react";
import { SectionLabel } from "@/components/ui/primitives";
import { testimonials } from "@/content/testimonials";
import { gsap, useGSAP } from "@/lib/gsap";

const tilts = [-1.2, 1, -0.6];
const pad = (n: number) => String(n).padStart(2, "0");
const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

export default function Testimonials() {
  const root = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const total = testimonials.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-heading]", {
          y: 48,
          autoAlpha: 0,
          duration: 1.1,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 60%", once: true },
        });
      });

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
        if (cards.length < 2) return;
        const steps = cards.length - 1;

        gsap.set(cards, { rotation: (i) => tilts[i % tilts.length] });
        gsap.set(cards.slice(1), { yPercent: 115, rotation: (i) => tilts[(i + 1) % tilts.length] + 7 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: `+=${steps * 85}%`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            onUpdate: (self) => {
              const idx = Math.min(steps, Math.round(self.progress * steps));
              if (counter.current) counter.current.textContent = pad(idx + 1);
              if (bar.current) gsap.set(bar.current, { scaleY: (idx + 1) / cards.length });
            },
          },
        });

        for (let i = 1; i < cards.length; i++) {
          const at = i - 1;
          tl.to(cards[i], { yPercent: 0, rotation: tilts[i % tilts.length], duration: 1 }, at);
          for (let j = 0; j < i; j++) {
            const depth = i - j;
            tl.to(
              cards[j],
              {
                scale: 1 - 0.05 * depth,
                yPercent: -3 * depth,
                opacity: Math.max(0.25, 1 - 0.45 * depth),
                duration: 1,
              },
              at,
            );
          }
        }

        return () => {
          if (counter.current) counter.current.textContent = pad(1);
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-paper-2 py-24 md:flex md:min-h-screen md:items-center md:py-0">
      <div className="container-x grid w-full gap-12 md:grid-cols-12 md:items-center">
        <div className="md:col-span-4">
          <SectionLabel index="05">Kind words</SectionLabel>
          <h2 data-heading className="display mt-8 text-[clamp(3.2rem,7vw,7rem)]">
            From people I&apos;ve built with
          </h2>

          <div className="mt-10 hidden items-center gap-4 font-mono text-xs uppercase tracking-widest md:flex" aria-hidden="true">
            <span className="relative h-12 w-px bg-line">
              <span ref={bar} className="absolute inset-0 origin-top bg-accent" style={{ transform: `scaleY(${1 / total})` }} />
            </span>
            <span>
              <span ref={counter}>{pad(1)}</span> / {pad(total)}
            </span>
          </div>
        </div>

        <ul className="space-y-8 md:col-span-7 md:col-start-6 md:grid md:space-y-0 [&>li]:md:[grid-area:1/1]">
          {testimonials.map((t, i) => (
            <li key={t.name} data-card className="will-change-transform">
              <figure
                className="relative rounded-3xl border border-line bg-card p-7 shadow-[0_30px_60px_-40px_rgba(13,13,11,0.35)] max-md:rotate-[var(--tilt)] md:p-10"
                style={{ ["--tilt" as string]: `${tilts[i % tilts.length]}deg` }}
              >
                <span
                  className="display absolute right-6 top-2 text-[4.5rem] leading-none text-accent/80"
                  aria-hidden="true"
                >
                  &ldquo;
                </span>
                <blockquote className="pr-12 text-[clamp(1.25rem,2.1vw,1.85rem)] font-medium leading-snug tracking-tight">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4">
                  <span className="grid size-12 place-items-center rounded-full bg-ink font-mono text-sm text-paper">
                    {initials(t.name)}
                  </span>
                  <span>
                    <span className="block font-semibold">{t.name}</span>
                    <span className="mt-0.5 block text-sm text-muted">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
