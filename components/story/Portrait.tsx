import Image from "next/image";
import type { CSSProperties } from "react";
import { asset } from "@/lib/asset";

/** Cut-out portrait. "hero": full figure over a watercolour glow. "bust": head and shoulders dissolving into halftone. */
export default function Portrait({
  variant,
  className = "",
  style,
  sizes,
  preload = false,
}: {
  variant: "hero" | "bust" | "side";
  className?: string;
  style?: CSSProperties;
  sizes: string;
  preload?: boolean;
}) {
  return (
    <div data-portrait className={`pointer-events-none relative ${className}`} style={style}>
      {variant === "hero" && (
        <>
          <div className="watercolor absolute -left-[10%] top-[10%] h-[74%] w-[114%] opacity-80" />
          <div className="halftone-violet absolute -left-[2%] top-[18%] h-[58%] w-[102%] opacity-75" />
        </>
      )}
      {variant === "bust" && (
        <>
          <div className="absolute -inset-x-[18%] -top-[6%] bottom-[18%] rounded-full bg-[radial-gradient(closest-side,rgba(130,108,255,0.28),transparent)] blur-[10px]" />
          <div className="halftone-violet absolute -inset-x-[22%] -top-[10%] bottom-[10%]" />
        </>
      )}
      {variant === "side" && (
        <>
          <div className="absolute -left-[16%] top-[2%] h-[64%] w-[96%] rounded-full bg-[radial-gradient(closest-side,rgba(150,128,255,0.34),transparent)] blur-[16px]" />
          <div className="halftone-violet absolute -left-[22%] top-[4%] h-[66%] w-[92%]" />
        </>
      )}
      <Image
        src={asset("/images/portrait-cutout.webp")}
        alt="Muhammed Midlaj"
        width={871}
        height={1200}
        preload={preload}
        sizes={sizes}
        className={`relative h-auto w-full grayscale ${variant === "hero" ? "hero-cutout-mask" : variant === "bust" ? "bust-mask" : variant === "side" ? "[mask-image:linear-gradient(#000_78%,transparent_99%)]" : ""}`}
      />
    </div>
  );
}
