"use client";

import { useState, useSyncExternalStore } from "react";
import { scrollToTarget } from "@/components/motion/SmoothScroll";

const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

const subscribeClock = (cb: () => void) => {
  const id = window.setInterval(cb, 10_000);
  return () => window.clearInterval(id);
};

export function LocalTime() {
  const time = useSyncExternalStore(
    subscribeClock,
    () => timeFormat.format(new Date()),
    () => "--:--",
  );
  return <span className="tabular-nums">{time} IST</span>;
}

export function CopyEmail({ email, className = "" }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };
  return (
    <button type="button" onClick={copy} data-cursor="Copy" className={className} aria-live="polite">
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

export function BackToTop({ className = "" }: { className?: string }) {
  return (
    <button type="button" data-magnetic onClick={() => scrollToTarget(0)} className={className}>
      Back to top ↑
    </button>
  );
}
