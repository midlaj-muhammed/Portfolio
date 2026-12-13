import Link from "next/link";
import { SectionLabel } from "@/components/ui/primitives";
import WritingList from "./WritingList";
import { formatDate, posts, readingTime } from "@/content/posts";

export default function Writing() {
  const items = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    date: formatDate(p.date),
    tags: p.tags,
    minutes: readingTime(p),
    lead: p.body.find((b) => b.type === "p")?.text ?? p.excerpt,
  }));
  return (
    <section id="writing" className="container-x py-24 md:py-36">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <SectionLabel index="06">Writing</SectionLabel>
          <h2 data-reveal="lines" className="display mt-8 text-[clamp(3.4rem,9vw,9.5rem)]">
            Notes from the build
          </h2>
        </div>
        <Link href="/blog" className="label link-u pb-3" data-cursor="All">
          All posts →
        </Link>
      </div>

      <WritingList items={items} />
    </section>
  );
}
