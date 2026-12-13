import type { ReactNode, SVGProps } from "react";

export function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.length > 1 && part.startsWith("`") && part.endsWith("`") ? (
          <code key={i} className="inline">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function ArrowUpRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" {...props}>
      <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" {...props}>
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SectionLabel({ index, children, className = "" }: { index: string; children: ReactNode; className?: string }) {
  return (
    <div className={`label flex items-center gap-3 ${className}`}>
      <span className="tabular-nums">({index})</span>
      <span className="h-px w-10 bg-current opacity-40" />
      <span>{children}</span>
    </div>
  );
}

export function Pill({
  href,
  children,
  variant = "ink",
  external,
  cursor,
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "ink" | "line" | "paper" | "accent";
  external?: boolean;
  cursor?: string;
  className?: string;
}) {
  const styles = {
    ink: "bg-ink text-paper hover:bg-accent",
    accent: "bg-accent text-paper hover:bg-ink",
    paper: "bg-paper text-ink hover:bg-card",
    line: "border border-current/25 hover:bg-ink hover:text-paper hover:border-ink",
  }[variant];
  return (
    <a
      href={href}
      data-magnetic
      data-cursor={cursor}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors duration-300 ${styles} ${className}`}
    >
      {children}
    </a>
  );
}
