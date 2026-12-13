import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Inline } from "@/components/ui/primitives";
import { formatDate, posts, readingTime, type Block } from "@/content/posts";
import { profile } from "@/content/profile";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", title: post.title, description: post.excerpt, publishedTime: post.date },
  };
}

function Render({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2 className="mt-14 text-[clamp(1.5rem,2.4vw,2rem)] font-semibold tracking-tight">{block.text}</h2>;
    case "p":
      return (
        <p className="mt-5 text-lg leading-relaxed text-ink-2">
          <Inline text={block.text} />
        </p>
      );
    case "ul":
      return (
        <ul className="mt-5 space-y-3 text-lg text-ink-2">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3">
              <span className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" aria-hidden="true" />
              <span>
                <Inline text={item} />
              </span>
            </li>
          ))}
        </ul>
      );
    case "code":
      return (
        <pre className="mt-6 overflow-x-auto rounded-2xl bg-ink p-5 font-mono text-sm leading-relaxed text-paper">
          <code>{block.text}</code>
        </pre>
      );
    case "quote":
      return (
        <blockquote className="my-10 border-l-2 border-accent pl-6 text-[clamp(1.4rem,2.4vw,2rem)] font-medium leading-snug tracking-tight">
          {block.text}
        </blockquote>
      );
  }
}

export default async function PostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const index = posts.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const post = posts[index];
  const next = posts[(index + 1) % posts.length];

  return (
    <article className="pb-28 pt-32 md:pt-40">
      <header className="container-x">
        <Link href="/blog" className="label link-u text-muted">
          ← All writing
        </Link>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <span className="label text-muted">{formatDate(post.date)}</span>
          <span className="label text-muted">· {readingTime(post)} min read</span>
          {post.tags.map((t) => (
            <span key={t} className="rounded-full border border-ink/15 px-3 py-1 text-xs">
              {t}
            </span>
          ))}
        </div>
        <h1 data-reveal="lines" className="mt-6 max-w-[22ch] text-[clamp(2.4rem,5.6vw,5.4rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
          {post.title}
        </h1>
      </header>

      <div className="container-x mt-14 grid gap-10 md:grid-cols-12">
        <aside className="hidden md:col-span-3 md:block">
          <div className="sticky top-32 space-y-1 text-sm">
            <p className="font-semibold">{profile.name}</p>
            <p className="text-muted">{profile.role}</p>
          </div>
        </aside>
        <div className="prose-code min-w-0 max-w-[68ch] md:col-span-8">
          <p className="text-xl leading-relaxed text-muted">{post.excerpt}</p>
          {post.body.map((b, i) => (
            <Render key={i} block={b} />
          ))}
        </div>
      </div>

      {next.slug !== post.slug && (
        <div className="container-x mt-24">
          <Link href={`/blog/${next.slug}`} className="group block border-t border-ink pt-8" data-cursor="Next">
            <span className="label text-muted">Next note</span>
            <span className="mt-3 block text-[clamp(1.6rem,3.4vw,3rem)] font-semibold leading-tight tracking-tight transition-colors group-hover:text-accent">
              {next.title} →
            </span>
          </Link>
        </div>
      )}
    </article>
  );
}
