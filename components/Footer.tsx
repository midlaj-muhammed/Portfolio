import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { serif } from "@/lib/fonts";
import { profile } from "@/content/profile";
import { BackToTop, LocalTime } from "@/components/ui/client-bits";
import { FooterStatus, PlaneLanding } from "@/components/FooterBits";
import { asset } from "@/lib/asset";

const explore = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Path", href: "/#path" },
  { label: "Writing", href: "/blog" },
  { label: "Contact", href: "/#contact" },
];

// top/left start (%), angle, travel (px), tail length (px), duration, delay
const COMETS = [
  { top: 8, left: 80, r: -28, d: 560, len: 210, dur: 9, delay: 0.6 },
  { top: 20, left: 54, r: -33, d: 460, len: 150, dur: 12, delay: 3.4 },
  { top: 4, left: 36, r: -24, d: 620, len: 240, dur: 14, delay: 6.2 },
  { top: 27, left: 94, r: -38, d: 400, len: 130, dur: 10, delay: 8.6 },
  { top: 13, left: 14, r: -152, d: 440, len: 170, dur: 13, delay: 4.8 },
  { top: 33, left: 68, r: -30, d: 320, len: 110, dur: 8, delay: 2.1 },
  { top: 6, left: 60, r: -150, d: 500, len: 190, dur: 16, delay: 10.4 },
];

const STARS = [
  [7, 12], [15, 30], [24, 8], [41, 18], [58, 9], [69, 24], [83, 14], [92, 31], [33, 36], [76, 40],
] as const;

function PlaneMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <path d="M29 16 3 5.5 8.2 16 3 26.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M29 16H8.2M8.2 16 5.6 22.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-[#030a3b] text-white">
      <div className="absolute inset-x-0 -bottom-[8%] -top-[8%] -z-20" data-parallax="0.05" aria-hidden="true">
        <Image src={asset("/images/footer-twilight.webp")} alt="" fill sizes="100vw" className="object-cover object-[50%_60%]" />
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-x-0 top-0 h-[30vh] bg-linear-to-b from-[#0a1352] via-[#0a1352]/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[55%] bg-linear-to-t from-[#030a3b] via-[#030a3b]/85 to-transparent" />
        <div className="halftone absolute -left-[8%] top-[6%] h-[55%] w-[45%]" />
        <div className="halftone absolute -right-[10%] top-[18%] h-[50%] w-[40%]" />
        {STARS.map(([x, y], i) => (
          <span
            key={i}
            className="twinkle"
            style={{ left: `${x}%`, top: `${y}%`, width: 2, height: 2, animationDelay: `${(i * 0.7) % 3.6}s` } as CSSProperties}
          />
        ))}
        {COMETS.map((c, i) => (
          <span
            key={i}
            className="comet"
            style={
              {
                top: `${c.top}%`,
                left: `${c.left}%`,
                "--r": `${c.r}deg`,
                "--d": `${c.d}px`,
                "--len": `${c.len}px`,
                "--dur": `${c.dur}s`,
                "--delay": `${c.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="container-x flex min-h-[100svh] flex-col pt-28 md:pt-36">
        <div className="mx-auto max-w-5xl text-center">
          <PlaneLanding />
          <h2
            data-reveal="lines"
            className={`${serif.className} mt-6 text-[clamp(2.4rem,5.2vw,5rem)] leading-[1.02] tracking-[-0.01em] [text-shadow:0_4px_40px_rgba(4,10,60,0.6)]`}
          >
            Less demo, more production.
            <br />
            Let&apos;s build AI that ships.
          </h2>
          <p data-reveal="fade" className="mx-auto mt-6 max-w-[54ch] text-[clamp(0.95rem,1.15vw,1.08rem)] leading-relaxed text-white/75">
            Whether you&apos;re hiring for an AI role, scoping a RAG or voice-agent build, or just want to trade notes on agents,
            my inbox is always open.
          </p>
          <div data-reveal="fade" data-delay="0.1" className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href={`mailto:${profile.email}`}
              data-magnetic
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0b1354] shadow-[0_10px_30px_-10px_rgba(255,255,255,0.5)] transition-colors hover:bg-[#ff7a45] hover:text-white"
            >
              Write to me
            </a>
            <a
              href={profile.resume}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic
              className="rounded-full bg-white/10 px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition-colors hover:bg-white/20"
            >
              Download CV ↗
            </a>
          </div>
          <FooterStatus />
        </div>

        <div className="mt-auto grid gap-10 pb-10 pt-28 sm:grid-cols-2 md:grid-cols-12 md:gap-6">
          <div className="sm:col-span-2 md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label={`${profile.name}, home`}>
              <PlaneMark className="size-7 text-[#ff7a45]" />
              <span className={`${serif.className} text-[2rem] leading-none`}>{profile.name}</span>
            </Link>
            <p className="mt-4 max-w-[36ch] text-sm leading-relaxed text-white/70">
              AI engineer building practical AI, from retrieval pipelines to voice agents, in {profile.location}.
            </p>
          </div>
          <nav aria-label="Footer" className="md:col-span-2 md:col-start-8">
            <p className={`${serif.className} text-xl text-white/90`}>Explore</p>
            <ul className="mt-3 space-y-2 text-sm text-white/70">
              {explore.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="link-u transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-3">
            <p className={`${serif.className} text-xl text-white/90`}>Connect</p>
            <ul className="mt-3 space-y-2 text-sm text-white/70">
              <li>
                <a href={`mailto:${profile.email}`} className="link-u break-all transition-colors hover:text-white">
                  {profile.email}
                </a>
              </li>
              {profile.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-u transition-colors hover:text-white">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/15 py-6 text-xs text-white/60 md:flex-row md:items-center md:justify-between">
          <span>
            © {profile.year} {profile.name}. Built with care in {profile.city}.
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>
              {profile.city} · <LocalTime />
            </span>
            <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="link-u transition-colors hover:text-white">
              Resume
            </a>
            <BackToTop className="link-u transition-colors hover:text-white" />
          </div>
        </div>
      </div>
    </footer>
  );
}
