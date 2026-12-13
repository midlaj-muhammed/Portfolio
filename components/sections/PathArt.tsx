import { useId } from "react";
import type { PathArt as ArtKind } from "@/content/experience";

/** Small paper sculptures: shared materials, lighting, and perspective. */
export default function PathArt({ kind }: { kind: ArtKind }) {
  const id = useId().replaceAll(":", "");
  const face = `url(#${id}-face)`;
  const edge = `url(#${id}-edge)`;
  const blue = `url(#${id}-blue)`;
  return (
    <svg aria-hidden="true" viewBox="0 0 360 360" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2="0.85" y2="1">
          <stop stopColor="var(--color-card)" />
          <stop offset="1" stopColor="var(--color-paper-2)" />
        </linearGradient>
        <linearGradient id={`${id}-edge`} x2="1" y2="1">
          <stop stopColor="var(--color-paper-2)" />
          <stop offset="1" stopColor="var(--color-muted)" />
        </linearGradient>
        <linearGradient id={`${id}-blue`} x2="0.8" y2="1">
          <stop stopColor="var(--color-accent)" />
          <stop offset="1" stopColor="var(--color-accent-2)" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-40%" y="-40%" width="180%" height="200%">
          <feDropShadow dx="0" dy="18" stdDeviation="12" floodColor="var(--color-ink)" floodOpacity="0.13" />
        </filter>
      </defs>
      <g filter={`url(#${id}-shadow)`} stroke="var(--color-ink)" strokeOpacity="0.16" strokeWidth="1">
        {kind === "ai" && (
          <g transform="translate(180 174) rotate(-12)">
            <path d="M-102-85L85-85 103-67 103 103-85 103-102 86Z" fill={edge} />
            <rect x="-103" y="-103" width="188" height="188" rx="28" fill={face} />
            <rect x="-81" y="-81" width="144" height="144" rx="18" fill="var(--color-ink)" />
            <rect x="-53" y="-53" width="88" height="88" rx="14" fill={blue} />
            {[-58, -26, 6, 38].map((n) => <g key={n} stroke="var(--color-muted)" strokeWidth="4"><path d={`M${n} -120v16M${n} 86v17M-120 ${n}h16M86 ${n}h17`} /></g>)}
            <path d="M-33-9h10l7-18 12 37L6-9h11" fill="none" stroke="var(--color-card)" strokeOpacity="1" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="51" cy="51" r="4" fill="var(--color-signal)" stroke="none" />
          </g>
        )}
        {kind === "stack" && [184, 128, 72].map((y, i) => (
          <g key={y}>
            <path d={`M56 ${y + 54}l124 58 124-58v22l-124 58L56 ${y + 76}Z`} fill={i === 2 ? blue : edge} />
            <path d={`M180 ${y}l124 54-124 58L56 ${y + 54}Z`} fill={i === 2 ? blue : face} />
            <path d={`M180 ${y + 14}l92 40-92 42-92-42Z`} fill="none" stroke={i === 2 ? "var(--color-card)" : "var(--color-muted)"} strokeOpacity="0.4" />
            <path d={`M180 ${y + 112}v22`} fill="none" />
            <circle cx="88" cy={y + 80} r="3" fill={i === 2 ? "var(--color-card)" : "var(--color-accent)"} stroke="none" />
          </g>
        ))}
        {kind === "code" && (
          <g transform="rotate(-9 180 180)">
            <rect x="55" y="84" width="262" height="204" rx="18" fill={edge} />
            <rect x="43" y="70" width="262" height="204" rx="18" fill={face} />
            <rect x="59" y="114" width="230" height="144" rx="7" fill="var(--color-ink)" />
            {[68, 82, 96].map((x) => <circle key={x} cx={x} cy="93" r="3" fill="var(--color-muted)" stroke="none" />)}
            <path d="M82 144l14 12-14 12M110 169h43" fill="none" stroke="var(--color-card)" strokeOpacity="1" strokeWidth="3" />
            <path d="M82 203h102M82 218h65" stroke="var(--color-muted)" strokeOpacity="0.6" strokeWidth="3" />
            <g transform="translate(205 193) rotate(12)">
              <rect width="108" height="78" rx="12" fill={blue} />
              <path d="M35 26L22 39l13 13M73 26l13 13-13 13M60 22L48 56" fill="none" stroke="var(--color-card)" strokeOpacity="1" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>
        )}
        {kind === "cap" && (
          <g>
            <path d="M100 162v64q80 50 160 0v-64" fill={edge} />
            <path d="M100 155v57q80 50 160 0v-57" fill={face} />
            <path d="M180 65L323 131 180 202 37 131Z" fill="var(--color-ink)" />
            <path d="M180 65L323 131 180 189 37 131Z" fill={face} />
            <path d="M180 92l89 39-89 37-89-37Z" fill={blue} />
            <path d="M180 131l102 8v111" fill="none" stroke="var(--color-accent)" strokeWidth="3" strokeOpacity="1" />
            <circle cx="180" cy="131" r="6" fill="var(--color-card)" />
            <path d="M276 242h12l7 35h-26Z" fill={blue} />
          </g>
        )}
        {kind === "grad" && (
          <g transform="rotate(10 180 180)">
            <path d="M76 58h201l12 17v225H91l-15-17Z" fill={edge} />
            <rect x="69" y="53" width="208" height="234" rx="7" fill={face} />
            <rect x="84" y="68" width="178" height="204" rx="2" fill="none" />
            <path d="M114 109h118M114 124h78M114 163h118M114 176h102M114 189h111" fill="none" stroke="var(--color-muted)" strokeOpacity="0.45" strokeWidth="3" />
            <path d="M207 248l-13 65 28-15 23 19 3-69" fill={blue} />
            <circle cx="225" cy="231" r="32" fill={blue} />
            <circle cx="225" cy="231" r="24" fill="none" stroke="var(--color-card)" strokeOpacity="0.5" />
            <path d="M213 231l8 8 16-18" fill="none" stroke="var(--color-card)" strokeOpacity="1" strokeWidth="3" />
          </g>
        )}
      </g>
    </svg>
  );
}
