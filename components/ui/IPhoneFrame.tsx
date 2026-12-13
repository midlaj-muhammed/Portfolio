import type { ReactNode } from "react";

// Screen insets in device-width cqw; aspect keeps the screen at iPhone 15's 393×852.
const SCREEN_INSET = 4.6;
const DEVICE_ASPECT = `100 / ${(100 - 2 * SCREEN_INSET) * (852 / 393) + 2 * SCREEN_INSET}`;

/** CSS iPhone frame. Children render inside a size container, so `cqw` = 1% of the screen width. */
export function IPhoneFrame({
  children,
  className = "",
  screenClassName = "",
}: {
  children: ReactNode;
  className?: string;
  screenClassName?: string;
}) {
  return (
    <div className={`@container relative w-full select-none ${className}`} style={{ aspectRatio: DEVICE_ASPECT }}>
      <span aria-hidden="true" className="iphone-key absolute -left-[0.9cqw] top-[17%] h-[4.2%] w-[1.4cqw] rounded-l-[0.7cqw]" />
      <span aria-hidden="true" className="iphone-key absolute -left-[0.9cqw] top-[24.5%] h-[7.6%] w-[1.4cqw] rounded-l-[0.7cqw]" />
      <span aria-hidden="true" className="iphone-key absolute -left-[0.9cqw] top-[33.8%] h-[7.6%] w-[1.4cqw] rounded-l-[0.7cqw]" />
      <span aria-hidden="true" className="iphone-key absolute -right-[0.9cqw] top-[27%] h-[11.5%] w-[1.4cqw] rounded-r-[0.7cqw]" />

      <div aria-hidden="true" className="iphone-band absolute inset-0 rounded-[16cqw]">
        <span className="absolute left-0 top-[9%] h-[0.7cqw] w-[1.6cqw] bg-black/25" />
        <span className="absolute bottom-[9%] left-0 h-[0.7cqw] w-[1.6cqw] bg-black/25" />
        <span className="absolute right-0 top-[9%] h-[0.7cqw] w-[1.6cqw] bg-black/25" />
        <span className="absolute bottom-[9%] right-0 h-[0.7cqw] w-[1.6cqw] bg-black/25" />
      </div>
      <div aria-hidden="true" className="iphone-bezel absolute inset-[1.5cqw] rounded-[14.5cqw]" />

      <div
        className={`@container absolute overflow-hidden rounded-[11.4cqw] bg-white ${screenClassName}`}
        style={{ inset: `${SCREEN_INSET}cqw` }}
      >
        {children}
        <span aria-hidden="true" className="absolute left-1/2 top-[2cqw] z-20 h-[8.8cqw] w-[31cqw] -translate-x-1/2 rounded-full bg-black">
          <span className="absolute right-[3cqw] top-1/2 size-[3.2cqw] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#3b4a7a_0%,#141a2e_45%,#050507_75%)]" />
        </span>
        <span aria-hidden="true" className="iphone-glare pointer-events-none absolute inset-0 z-30" />
      </div>
    </div>
  );
}
