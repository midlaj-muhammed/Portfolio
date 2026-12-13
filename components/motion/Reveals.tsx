"use client";

import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

const show = (el: Element) => gsap.set(el, { visibility: "visible" });
const once = (el: Element, start = "top 88%") => ({ trigger: el, start, once: true });

export default function Reveals() {
  const pathname = usePathname();

  useGSAP(
    () => {
      const els = <T extends HTMLElement = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        els("[data-reveal]").forEach(show);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        els('[data-reveal="lines"]').forEach((el) => {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit(self) {
              show(el);
              return gsap.from(self.lines, {
                yPercent: 110,
                duration: 1.1,
                ease: "expo.out",
                stagger: 0.08,
                scrollTrigger: once(el),
              });
            },
          });
        });

        els('[data-reveal="words"]').forEach((el) => {
          SplitText.create(el, {
            type: "words",
            autoSplit: true,
            onSplit(self) {
              show(el);
              return gsap.fromTo(
                self.words,
                { opacity: 0.14 },
                {
                  opacity: 1,
                  ease: "none",
                  stagger: 0.1,
                  scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 50%", scrub: true },
                },
              );
            },
          });
        });

        els('[data-reveal="fade"]').forEach((el) => {
          show(el);
          gsap.from(el, {
            y: 40,
            autoAlpha: 0,
            duration: 1.1,
            ease: "expo.out",
            delay: Number(el.dataset.delay ?? 0),
            scrollTrigger: once(el),
          });
        });

        els('[data-reveal="stagger"]').forEach((el) => {
          show(el);
          gsap.from(el.children, {
            y: 28,
            autoAlpha: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.06,
            scrollTrigger: once(el, "top 90%"),
          });
        });

        els('[data-reveal="clip"]').forEach((el) => {
          show(el);
          const tl = gsap.timeline({ scrollTrigger: once(el, "top 85%") });
          tl.fromTo(
            el,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut", clearProps: "clipPath" },
          );
          const img = el.querySelector("img");
          if (img) tl.from(img, { scale: 1.25, duration: 1.8, ease: "expo.out" }, 0);
        });

        els("[data-parallax]").forEach((el) => {
          const amount = Number(el.dataset.parallax) || 0.12;
          gsap.fromTo(
            el,
            { yPercent: -amount * 100 },
            {
              yPercent: amount * 100,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        els("[data-hero-out]").forEach((el) => {
          gsap.to(el, {
            yPercent: -18,
            opacity: 0.25,
            ease: "none",
            scrollTrigger: { trigger: el.closest("section") ?? el, start: "top top", end: "bottom top", scrub: true },
          });
        });
      });

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      document.fonts?.ready.then(refresh);
      return () => window.removeEventListener("load", refresh);
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}
