import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/primitives";
import { formatDate, posts, readingTime } from "@/content/posts";

export const metadata: Metadata = {
  title: "Writing",
  description: "Notes on building production AI: RAG, voice agents, agentic workflows and security.",
};

export default function BlogIndex() {
  return (
    <div className="container-x pb-28 pt-32 md:pt-40">
      <p className="label text-muted">Writing · {posts.length} notes</p>
      <h1 data-reveal="lines" className="display mt-6 text-[clamp(4rem,14vw,15rem)]">
        Notes from the build
      </h1>
      <ul data-reveal="stagger" className="mt-16 border-t border-ink">
        {posts.map((p) => (
          <li key={p.slug} className="border-b border-line">
            <Link href={`/blog/${p.slug}`} data-cursor="Read" className="group grid gap-3 py-8 md:grid-cols-12 md:gap-6 md:py-10">
              <span className="label text-muted md:col-span-2 md:pt-2">{formatDate(p.date)}</span>
              <span className="md:col-span-8">
                <span className="block text-[clamp(1.5rem,3vw,2.6rem)] font-semibold leading-tight tracking-tight transition-colors group-hover:text-accent">
                  {p.title}
                </span>
                <span className="mt-3 block max-w-[60ch] text-muted">{p.excerpt}</span>
              </span>
              <span className="flex items-center gap-2 font-mono text-xs text-muted md:col-span-2 md:justify-end md:pt-3">
                {readingTime(p)} min read
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
