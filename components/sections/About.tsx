import Image from "next/image";
import { SectionLabel } from "@/components/ui/primitives";
import { profile } from "@/content/profile";
import { asset } from "@/lib/asset";

export default function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-accent text-paper">
      <div className="container-x py-24 md:py-36">
        <div className="flex items-center justify-between">
          <SectionLabel index="01">About</SectionLabel>
          <span className="label hidden text-paper/60 md:block">{profile.location}</span>
        </div>

        <p
          data-reveal="words"
          className="mt-12 max-w-[30ch] text-[clamp(1.75rem,4.2vw,4.1rem)] font-medium leading-[1.06] tracking-[-0.025em] md:mt-16"
        >
          {profile.about}
        </p>

        <div className="mt-20 grid gap-12 md:mt-28 md:grid-cols-12 md:gap-6">
          <div className="relative md:col-span-5">
            <div data-reveal="clip" className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-accent-2">
              <Image
                src={asset("/images/profile.webp")}
                alt="Portrait of Muhammed Midlaj"
                fill
                sizes="(min-width: 768px) 40vw, 90vw"
                className="object-cover object-top"
              />
            </div>
          </div>

          <div className="flex flex-col justify-end md:col-span-6 md:col-start-7">
            <dl data-reveal="stagger" className="grid grid-cols-2 border-t border-paper/25">
              {profile.stats.map((s, i) => (
                <div
                  key={s.label}
                  className={`border-b border-paper/25 py-7 ${i % 2 === 0 ? "border-r pr-5" : "pl-5"}`}
                >
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="display text-[clamp(3.2rem,7vw,6.5rem)]">{s.value}</dd>
                  <dd className="mt-3 max-w-[24ch] text-sm text-paper/75">{s.label}</dd>
                </div>
              ))}
            </dl>
            <p data-reveal="fade" className="mt-10 max-w-[52ch] text-paper/80">
              Outside work I play CTFs, write security tooling for SOC teams, and turn weekend ideas into deployed products. Most of
              them live on GitHub.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
