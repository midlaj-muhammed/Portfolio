"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { lockScroll, scrollToTarget } from "@/components/motion/SmoothScroll";
import { profile } from "@/content/profile";
import { asset } from "@/lib/asset";

const nav = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Path", href: "/#path" },
  { label: "Writing", href: "/#writing" },
  { label: "Contact", href: "/#contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lockScroll(open);
    return () => lockScroll(false);
  }, [open]);

  useGSAP(
    () => {
      let hidden = false;
      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate(self) {
          if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
          const hide = self.direction === 1 && self.scroll() > 240;
          if (hide === hidden) return;
          hidden = hide;
          gsap.to(header.current, { yPercent: hide ? -140 : 0, duration: 0.45, ease: "power3.out", overwrite: true });
        },
      });
      return () => st.kill();
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false);
    if (pathname === "/" && href.startsWith("/#")) {
      e.preventDefault();
      scrollToTarget(href.slice(1));
    }
  };

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left scale-x-0 bg-accent" ref={bar} aria-hidden="true" />
      <header ref={header} className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-4 p-3 md:p-4">
        <Link
          href="/"
          onClick={(e) => go(e, "/#top")}
          className="flex items-center gap-2.5 rounded-full border border-line bg-card/80 py-1.5 pl-1.5 pr-4 backdrop-blur-md"
          data-magnetic
        >
          <Image src={asset("/images/avatar.webp")} alt="" width={34} height={34} className="rounded-full" />
          <span className="leading-tight">
            <span className="block text-[13px] font-semibold">{profile.name}</span>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-muted">{profile.role}</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden rounded-full border border-line bg-card/80 p-1 backdrop-blur-md md:block">
          <ul className="flex items-center">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={(e) => go(e, item.href)}
                  className="block rounded-full px-4 py-2 text-[13px] font-medium transition-colors hover:bg-ink hover:text-paper"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-1 block rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-paper transition-colors hover:bg-accent"
              >
                CV ↗
              </a>
            </li>
          </ul>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="rounded-full border border-line bg-card/80 px-5 py-3 text-[13px] font-medium backdrop-blur-md md:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </header>

      <div
        id="mobile-menu"
        hidden={!open}
        data-lenis-prevent
        className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-paper px-6 pb-10 pt-28 md:hidden"
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      >
        <ul className="space-y-1">
          {nav.map((item, i) => (
            <li key={item.href} className="overflow-hidden">
              <Link
                href={item.href}
                onClick={(e) => go(e, item.href)}
                className="display flex items-baseline gap-3 text-[18vw]"
              >
                <span className="font-mono text-xs font-normal tracking-normal text-muted">0{i + 1}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="font-semibold">
            CV ↗
          </a>
          {profile.socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
