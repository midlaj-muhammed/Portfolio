import Image from "next/image";
import type { CSSProperties } from "react";
import { IPhoneFrame } from "@/components/ui/IPhoneFrame";
import type { AppScreen } from "@/content/projects";

const OFFSETS = [12, 0, 6, 16];

function StatusBar({ tone }: { tone: "light" | "dark" }) {
  return (
    <div
      className={`absolute inset-x-0 top-0 z-10 grid h-[12.8cqw] grid-cols-[1fr_31cqw_1fr] items-center px-[7cqw] text-[4.6cqw] font-semibold tracking-tight ${
        tone === "dark" ? "text-white" : "text-black"
      }`}
    >
      <span className="text-center">9:41</span>
      <span />
      <span className="flex items-center justify-center gap-[1.2cqw] [&_svg]:h-[3.4cqw] [&_svg]:w-auto">
        <svg viewBox="0 0 18 12" fill="currentColor" aria-hidden="true">
          <rect x="0" y="8" width="3" height="4" rx="0.8" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
          <rect x="10" y="3" width="3" height="9" rx="0.8" />
          <rect x="15" y="0" width="3" height="12" rx="0.8" />
        </svg>
        <svg viewBox="0 0 16 12" fill="currentColor" aria-hidden="true">
          <path d="M8 11.6 5.6 9.2a3.4 3.4 0 0 1 4.8 0ZM3.4 6.9a6.5 6.5 0 0 1 9.2 0l-1.5 1.5a4.4 4.4 0 0 0-6.2 0ZM1.1 4.6a9.8 9.8 0 0 1 13.8 0l-1.5 1.5a7.7 7.7 0 0 0-10.8 0Z" />
        </svg>
        <svg viewBox="0 0 27 12" fill="currentColor" aria-hidden="true">
          <rect x="0.6" y="0.6" width="22.8" height="10.8" rx="3.2" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.4" />
          <rect x="2.4" y="2.4" width="19.2" height="7.2" rx="1.8" />
          <rect x="24.4" y="4" width="1.8" height="4" rx="0.9" opacity="0.45" />
        </svg>
      </span>
    </div>
  );
}

export default function AppShowcase({ screens, shift = false }: { screens: AppScreen[]; shift?: boolean }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-[radial-gradient(ellipse_at_50%_30%,#ffffff_0%,#ece8ff_38%,#c9bff6_100%)]">
      <div
        data-shift={shift ? "" : undefined}
        className="absolute inset-0 flex items-start justify-center gap-[3%] pt-[4%] sm:gap-[2.6%] sm:pt-[8%]"
      >
        {screens.slice(0, 4).map((screen, i) => (
          <div
            key={screen.src}
            className={`w-[23%] shrink-0 sm:w-[19.5%] ${i === 3 ? "hidden sm:block" : ""}`}
            style={{ transform: `translateY(${OFFSETS[i] ?? 0}%)` } as CSSProperties}
          >
            <IPhoneFrame>
              <Image
                src={screen.src}
                alt={screen.alt}
                fill
                sizes="(min-width: 1024px) 12vw, 24vw"
                className="object-cover object-top"
              />
              <StatusBar tone={screen.tone ?? "light"} />
              <span
                aria-hidden="true"
                className="absolute bottom-[2.2cqw] left-1/2 z-10 h-[1.4cqw] w-[36cqw] -translate-x-1/2 rounded-full bg-black/85"
              />
            </IPhoneFrame>
          </div>
        ))}
      </div>
    </div>
  );
}
