import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectVisual from "@/components/ui/ProjectVisual";
import { ArrowRight, ArrowUpRight, Inline } from "@/components/ui/primitives";
import { projects } from "@/content/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: `${p.title}: ${p.kicker}`,
    description: p.summary,
    openGraph: { title: p.title, description: p.summary, images: [{ url: p.image }] },
  };
}

export default async function CaseStudy(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const index = projects.findIndex((x) => x.slug === slug);
  if (index === -1) notFound();
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];

  const meta = [
    { k: "Role", v: p.role },
    { k: "Year", v: String(p.year) },
    { k: "Stack", v: p.stack.join(", ") },
  ];

  return (
    <article className="pt-32 md:pt-40">
      <div className="container-x">
        <Link href="/#work" className="label link-u text-muted">
          ← All work
        </Link>
        <p className="label mt-10 text-accent">
          Case study · {p.kicker}
        </p>
        <h1 data-reveal="lines" className="display mt-4 text-[clamp(4rem,14vw,15rem)]">
          {p.title}
        </h1>
        <p data-reveal="fade" className="mt-8 max-w-[34ch] text-[clamp(1.4rem,2.6vw,2.3rem)] font-medium leading-tight tracking-tight">
          {p.summary}
        </p>

        <dl data-reveal="stagger" className="mt-14 grid gap-6 border-t border-ink pt-6 md:grid-cols-4">
          {meta.map((m) => (
            <div key={m.k}>
              <dt className="label text-muted">{m.k}</dt>
              <dd className="mt-2">{m.v}</dd>
            </div>
          ))}
          <div>
            <dt className="label text-muted">Links</dt>
            <dd className="mt-2 flex flex-wrap gap-2">
              {p.live && (
                <a
                  href={p.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-paper hover:bg-accent"
                >
                  {p.liveLabel ?? "Live"} <ArrowUpRight className="size-3.5" />
                </a>
              )}
              <a
                href={p.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-ink/20 px-3 py-1.5 text-xs font-medium hover:bg-ink hover:text-paper"
              >
                Code <ArrowUpRight className="size-3.5" />
              </a>
              {p.extra && (
                <a
                  href={p.extra.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-ink/20 px-3 py-1.5 text-xs font-medium hover:bg-ink hover:text-paper"
                >
                  {p.extra.label} <ArrowUpRight className="size-3.5" />
                </a>
              )}
            </dd>
          </div>
        </dl>
      </div>

      <div className="container-x mt-16 md:mt-24">
        <a href={p.live ?? p.repo} target="_blank" rel="noopener noreferrer" data-cursor="Visit ↗" className="block">
          <div data-reveal="clip">
            <ProjectVisual project={p} sizes="92vw" />
          </div>
        </a>
      </div>

      <div className="container-x mt-24 grid gap-16 md:mt-36 md:grid-cols-12">
        <section className="md:col-span-4">
          <h2 className="label text-muted">01 · The problem</h2>
        </section>
        <p data-reveal="lines" className="text-[clamp(1.4rem,2.4vw,2.2rem)] font-medium leading-snug tracking-tight md:col-span-8">
          {p.problem}
        </p>

        <section className="md:col-span-4">
          <h2 className="label text-muted">02 · What I built</h2>
        </section>
        <ol data-reveal="stagger" className="prose-code md:col-span-8">
          {p.highlights.map((h, i) => (
            <li key={h} className="grid grid-cols-[3rem_1fr] border-b border-line py-5 text-lg">
              <span className="font-mono text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <Inline text={h} />
              </span>
            </li>
          ))}
        </ol>

        <section className="md:col-span-4">
          <h2 className="label text-muted">03 · How it flows</h2>
        </section>
        <ol data-reveal="stagger" className="flex flex-wrap items-center gap-2 md:col-span-8">
          {p.flow.map((f, i) => (
            <li key={f} className="flex items-center gap-2">
              <span
                className={`rounded-full border px-4 py-2 font-mono text-sm ${
                  i === p.flow.length - 1 ? "border-accent bg-accent text-paper" : "border-ink/15 bg-card"
                }`}
              >
                {f}
              </span>
              {i < p.flow.length - 1 && <ArrowRight className="size-4 text-muted" />}
            </li>
          ))}
        </ol>

        <section className="md:col-span-4">
          <h2 className="label text-muted">04 · Notes</h2>
        </section>
        <p data-reveal="fade" className="prose-code text-lg text-ink-2 md:col-span-8">
          <Inline text={p.notes} />
        </p>
      </div>

      <Link
        href={`/work/${next.slug}`}
        data-cursor="Next"
        className="group mt-32 block border-t border-ink bg-ink py-16 text-paper md:py-24"
      >
        <div className="container-x">
          <p className="label text-paper/50">Next project</p>
          <p className="display mt-4 flex items-center gap-[2vw] text-[clamp(3.5rem,12vw,13rem)] transition-colors group-hover:text-accent">
            {next.title}
            <ArrowRight className="size-[0.5em] transition-transform duration-500 group-hover:translate-x-4" />
          </p>
        </div>
      </Link>
    </article>
  );
}
