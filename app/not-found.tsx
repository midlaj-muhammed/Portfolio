import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[100svh] flex-col justify-center pt-24">
      <p className="label text-muted">Error 404</p>
      <h1 className="display mt-6 text-[clamp(5rem,22vw,22rem)]">404</h1>
      <p className="mt-6 max-w-[40ch] text-[clamp(1.3rem,2.4vw,2rem)] font-medium leading-tight tracking-tight">
        The model hallucinated this page. Let&apos;s get you back to something grounded.
      </p>
      <div className="mt-10">
        <Link
          href="/"
          data-magnetic
          className="inline-flex rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent"
        >
          Back home →
        </Link>
      </div>
    </section>
  );
}
