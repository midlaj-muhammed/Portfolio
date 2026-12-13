import Image from "next/image";
import type { ReactNode } from "react";

export default function BrowserFrame({
  url,
  label,
  src,
  alt = "",
  sizes = "100vw",
  className = "",
  imgClassName = "",
  shift = false,
  children,
}: {
  url?: string;
  label?: string;
  src?: string;
  alt?: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  shift?: boolean;
  children?: ReactNode;
}) {
  const host = label ?? (url ? new URL(url).host : "localhost");
  return (
    <div
      className={`overflow-hidden rounded-[14px] border border-line bg-card shadow-[0_40px_80px_-48px_rgba(13,13,11,0.45)] ${className}`}
    >
      <div className="flex items-center gap-1.5 border-b border-line px-3.5 py-2.5">
        <span className="size-2.5 rounded-full bg-ink/15" />
        <span className="size-2.5 rounded-full bg-ink/15" />
        <span className="size-2.5 rounded-full bg-ink/15" />
        <span className="ml-3 truncate rounded-full bg-ink/5 px-3 py-0.5 font-mono text-[11px] text-muted">{host}</span>
      </div>
      {children ?? (
        <div className="relative aspect-[16/10] overflow-hidden">
          {src && (
            <Image
              src={src}
              alt={alt}
              fill
              sizes={sizes}
              data-shift={shift ? "" : undefined}
              className={`object-cover object-top ${imgClassName}`}
            />
          )}
        </div>
      )}
    </div>
  );
}
