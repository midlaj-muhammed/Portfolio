"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import GlyphField from "@/components/motion/GlyphField";
import { LocalTime } from "@/components/ui/client-bits";
import { gsap, useGSAP } from "@/lib/gsap";
import { profile } from "@/content/profile";
import { asset } from "@/lib/asset";

const CHIPS = [
  { text: "rag.retrieve(top_k=8)", pos: "left-[50%] top-[44%]", dx: -140, dy: -70, d: "1.0s", show: "hidden md:flex" },
  { text: "voice.agent · ml / hi / en", pos: "right-[3%] top-[26%]", dx: 160, dy: -80, d: "1.15s", show: "hidden md:flex" },
  { text: "langgraph.run(plan → act)", pos: "left-[47%] top-[66%]", dx: -170, dy: 90, d: "1.3s", show: "hidden lg:flex" },
  { text: "deploy ✓ production", pos: "right-[4%] top-[56%]", dx: 170, dy: 70, d: "1.45s", show: "hidden md:flex" },
];

const STATEMENT = [
  { word: "Retrieval.", caption: "RAG pipelines that find the right answer" },
  { word: "Voice agents.", caption: "Malayalam, Hindi and English, mid-call" },
  { word: "Agentic AI.", caption: "Workflows that take work off people's desks" },
];

const chars = (word: string, offset = 0) =>
  [...word].map((c, i) => (
    <span key={i} className="rise" style={{ "--i": i + offset } as CSSProperties}>
      {c}
    </span>
  ));

export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const scan = useRef(-1);

  useGSAP(
    () => {
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();
      mm.add(
        { desktop: "(min-width: 768px)", motion: "(prefers-reduced-motion: no-preference)" },
        (context) => {
          const { desktop, motion } = context.conditions ?? {};
          if (!motion) return;
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: section.current,
              start: "top top",
              end: "+=110%",
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              onUpdate: (self) => {
                scan.current = self.progress;
              },
              onLeave: () => {
                scan.current = -1;
              },
              onLeaveBack: () => {
                scan.current = -1;
              },
            },
          });

          tl.to(q("[data-h=meta]"), { autoAlpha: 0, y: -24, duration: 0.25 }, 0)
            .to(q("[data-h=bottom]"), { autoAlpha: 0, y: 40, duration: 0.3 }, 0)
            .to(q("[data-h=cue]"), { autoAlpha: 0, duration: 0.15 }, 0)
            .to(q("[data-h=line1]"), { xPercent: -30, yPercent: -16, opacity: 0, duration: 0.34, ease: "power1.in" }, 0)
            .to(q("[data-h=line2]"), { xPercent: 24, yPercent: 16, opacity: 0, duration: 0.34, ease: "power1.in" }, 0)
            .to(
              q("[data-h=portrait]"),
              desktop
                ? { xPercent: 12, scale: 1.1, duration: 0.75, ease: "power2.inOut" }
                : { yPercent: 14, scale: 0.92, opacity: 0.2, duration: 0.6, ease: "power2.inOut" },
              0.05,
            )
            .to(q("[data-h=rings]"), { scale: 2.3, opacity: 0, duration: 0.8 }, 0.05);

          q("[data-h=chip]").forEach((chip: Element) => {
            const el = chip as HTMLElement;
            tl.to(el, { x: Number(el.dataset.dx), y: Number(el.dataset.dy), autoAlpha: 0, duration: 0.4, ease: "power1.in" }, 0.02);
          });

          tl.fromTo(q("[data-h=statement]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.32);
          q("[data-h=stmt]").forEach((row: Element, i: number) => {
            const at = 0.36 + i * 0.18;
            tl.fromTo(row.querySelector("[data-word]"), { yPercent: 110 }, { yPercent: 0, duration: 0.2, ease: "power3.out" }, at).fromTo(
              row.querySelector("[data-caption]"),
              { autoAlpha: 0, y: 14 },
              { autoAlpha: 1, y: 0, duration: 0.16, ease: "power2.out" },
              at + 0.08,
            );
          });
          tl.fromTo(q("[data-h=progress]"), { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0);
        },
      );
    },
    { scope: section },
  );

  return (
    <section id="top" ref={section} className="relative h-[100svh] min-h-[640px] overflow-hidden">
      <GlyphField scan={scan} className="fade-in absolute inset-0 size-full" />

      <div data-h="rings" aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[52%] size-0 md:left-[68%] md:top-[40%]">
        {[18, 27, 37].map((r, i) => (
          <span
            key={r}
            className="fade-in absolute"
            style={{ width: `${r * 2}vmax`, height: `${r * 2}vmax`, left: `${-r}vmax`, top: `${-r}vmax`, "--d": `${0.4 + i * 0.15}s` } as CSSProperties}
          >
            <span className="hero-ring absolute inset-0 rounded-full border border-ink/10" style={{ animationDelay: `${i * 1.3}s` }} />
          </span>
        ))}
      </div>

      <h1
        aria-label={profile.name}
        className="display container-x pointer-events-none absolute inset-x-0 top-[17%] whitespace-nowrap text-[clamp(3.6rem,17vw,17rem)] md:top-[15%]"
      >
        <span data-h="line1" className="block overflow-hidden pb-[0.02em]" aria-hidden="true">
          {chars(profile.first.toUpperCase())}
        </span>
        <span data-h="line2" className="block overflow-hidden pb-[0.02em]" aria-hidden="true">
          {chars(profile.last.toUpperCase(), 8)}
        </span>
      </h1>

      <div
        data-h="portrait"
        className="pointer-events-none absolute bottom-0 left-1/2 h-[64svh] -translate-x-1/2 origin-bottom md:left-[70%] md:h-[84svh]"
      >
        <Image
          src={asset("/images/portrait-cutout.webp")}
          alt="Muhammed Midlaj"
          width={871}
          height={1200}
          preload
          sizes="(min-width: 768px) 40vw, 80vw"
          className="clip-in h-full w-auto max-w-none drop-shadow-[0_30px_60px_rgba(13,13,11,0.18)]"
          style={{ "--d": "0.25s" } as CSSProperties}
        />
      </div>

      {CHIPS.map((c) => (
        <div key={c.text} data-h="chip" data-dx={c.dx} data-dy={c.dy} className={`absolute z-10 ${c.pos} ${c.show}`} aria-hidden="true">
          <span className="fade-in" style={{ "--d": c.d } as CSSProperties}>
            <span className="hero-chip inline-flex items-center gap-2 rounded-full bg-card/85 px-3 py-1.5 font-mono text-[11px] text-ink-2 shadow-[0_10px_30px_-12px_rgba(13,13,11,0.25)] ring-1 ring-line backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-accent" />
              {c.text}
            </span>
          </span>
        </div>
      ))}

      <div data-h="statement" className="invisible absolute inset-x-0 top-[16%] z-10 md:top-[22%]">
        <div className="container-x">
          {STATEMENT.map((s, i) => (
            <div key={s.word} data-h="stmt" className="mb-4 md:mb-6">
              <div className="overflow-hidden">
                <span data-word className="display block text-[clamp(3rem,13vw,4.6rem)] md:text-[clamp(4rem,8.2vw,8.6rem)]">
                  <span className="text-accent">0{i + 1}</span> {s.word}
                </span>
              </div>
              <p data-caption className="label mt-2 text-muted">
                {s.caption}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div data-h="meta" className="container-x label absolute inset-x-0 top-24 z-10 flex items-start justify-between gap-6 text-muted md:top-28">
        <span className="fade-in" style={{ "--d": "0.3s" } as CSSProperties}>
          [ {profile.role} ] · {profile.focus.join(" · ")}
        </span>
        <span className="fade-in hidden text-right md:block" style={{ "--d": "0.4s" } as CSSProperties}>
          {profile.location} · <LocalTime />
        </span>
      </div>

      <div data-h="bottom" className="absolute inset-x-0 bottom-0 z-10">
        <div className="bg-linear-to-t from-paper via-paper/80 to-transparent pb-7 pt-16 md:bg-none md:pb-9 md:pt-0">
          <div className="container-x flex flex-col gap-5 md:max-w-[52%]">
            <p
              className="fade-in max-w-[22ch] text-balance text-[clamp(1.35rem,2.4vw,2.1rem)] font-medium leading-[1.08] tracking-tight"
              style={{ "--d": "0.7s" } as CSSProperties}
            >
              Building <span className="text-accent">practical AI</span> that solves real-world problems.
            </p>
            <div className="fade-in flex flex-col gap-3" style={{ "--d": "0.85s" } as CSSProperties}>
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-card/80 px-3 py-1.5 text-xs backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-signal" />
                </span>
                {profile.availability}
              </span>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#work"
                  data-magnetic
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent"
                >
                  See selected work ↓
                </a>
                <a
                  href={profile.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic
                  className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-card/70 px-5 py-3 text-sm font-medium backdrop-blur transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  Download CV ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div data-h="cue" className="pointer-events-none absolute right-[2.2vw] top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-3 md:flex" aria-hidden="true">
        <span className="label rotate-180 text-muted [writing-mode:vertical-rl]">Scroll</span>
      </div>
      <div className="pointer-events-none absolute right-[2.2vw] top-[58%] z-10 hidden h-24 w-px bg-line md:block" aria-hidden="true">
        <div data-h="progress" className="h-full origin-top scale-y-0 bg-accent" />
      </div>
    </section>
  );
}
