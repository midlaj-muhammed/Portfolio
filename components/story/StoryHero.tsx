import { profile } from "@/content/profile";
import { ArrowUpRight } from "@/components/ui/primitives";
import Portrait from "./Portrait";
import VoiceGreeting from "./VoiceGreeting";
import "./StoryHero.css";

export default function StoryHero() {
  return (
    <section id="top" aria-label="Introduction" className="editorial-hero container-x bg-paper text-ink">
      <div className="hero-composition">
        <h1 className="hero-name" aria-label={profile.name}>
          <span className="hero-name-line" aria-hidden="true"><span>{profile.first}</span></span>
          <span className="hero-name-line" aria-hidden="true"><span>{profile.last}.</span></span>
        </h1>

        <figure className="hero-portrait" data-hero-portrait>
          <div className="hero-portrait-stage">
            <Portrait
              variant="hero"
              preload
              sizes="(min-width: 900px) 28vw, (min-width: 600px) 36vw, 68vw"
            />
          </div>
          <figcaption className="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
            <span>{profile.city}, Kerala</span>
            <span>Based in India</span>
          </figcaption>
        </figure>

        <div className="hero-introduction">
          <p className="text-lg font-medium md:text-xl">AI engineer at Codely.ai.</p>
          <p className="mt-2 max-w-[39ch] text-base leading-relaxed text-muted md:text-lg">
            I build retrieval systems, voice agents, and workflows that run in production.
          </p>
          <VoiceGreeting />
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href="#work" className="inline-flex min-h-12 items-center gap-4 rounded-full bg-ink px-6 text-sm font-medium text-paper transition-colors hover:bg-accent">
              View my work <ArrowUpRight className="size-4" />
            </a>
            <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 border-b border-ink/25 text-sm font-medium transition-colors hover:border-accent hover:text-accent">
              Download CV <ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>
      </div>
      <div className="hero-footer flex items-center justify-between gap-4 border-t border-line pt-5 text-xs text-muted">
        <span>Engineering with a practical point of view.</span>
        <a href="#about" className="inline-flex min-h-11 shrink-0 items-center gap-3 transition-colors hover:text-ink">More about me <span aria-hidden="true">↓</span></a>
      </div>
    </section>
  );
}
