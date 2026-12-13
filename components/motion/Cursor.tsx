"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const INTERACTIVE = "a, button, [role='button'], summary, label, [data-cursor]";
const SNAPPABLE = "a, button, [role='button'], summary";
const TEXT_INPUT = "input, textarea, select, [contenteditable='true']";
const RING = 36;
const HOVER = 56;
const PAD = 8;

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const pillText = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const d = dot.current;
    const r = ring.current;
    const p = pill.current;
    const pt = pillText.current;
    if (!d || !r || !p || !pt || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lag = reduce ? 0 : 0.35;

    gsap.set([d, r, p], { xPercent: -50, yPercent: -50 });
    gsap.set(r, { width: RING, height: RING, borderRadius: RING });

    const dx = gsap.quickSetter(d, "x", "px");
    const dy = gsap.quickSetter(d, "y", "px");
    const rx = gsap.quickTo(r, "x", { duration: lag, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: lag, ease: "power3" });
    const px = gsap.quickTo(p, "x", { duration: lag, ease: "power3" });
    const py = gsap.quickTo(p, "y", { duration: lag, ease: "power3" });

    let shown = false;
    let mouseX = 0;
    let mouseY = 0;
    let lastTarget: EventTarget | null = null;
    let state = "default";
    let snapEl: HTMLElement | null = null;
    let magnet: HTMLElement | null = null;
    let magnetRect: DOMRect | null = null;
    let mx: gsap.QuickToFunc | null = null;
    let my: gsap.QuickToFunc | null = null;

    const size = (w: number, h: number, radius: number, o = 0.45) =>
      gsap.to(r, { width: w, height: h, borderRadius: radius, duration: reduce ? 0 : o, ease: "expo.out", overwrite: "auto" });

    const releaseMagnet = () => {
      if (!magnet) return;
      gsap.to(magnet, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.45)" });
      magnet = magnetRect = mx = my = null;
    };

    const apply = (s: string, el: HTMLElement | null = null, text = "") => {
      state = s;
      snapEl = s === "snap" ? el : null;
      const ringOn = s !== "hidden" && s !== "label";
      gsap.to(r, { opacity: ringOn ? 1 : 0, duration: 0.2, overwrite: "auto" });
      gsap.to(d, { scale: s === "hidden" || s === "snap" || s === "label" ? 0 : 1, duration: 0.25, ease: "expo.out", overwrite: "auto" });
      gsap.to(p, { scale: s === "label" ? 1 : 0.6, opacity: s === "label" ? 1 : 0, duration: 0.3, ease: "expo.out", overwrite: "auto" });
      if (s === "label") pt.textContent = text;
      if (s === "snap" && el) {
        const b = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, 9999) + PAD / 2;
        size(b.width + PAD * 2, b.height + PAD * 2, Math.min(rad, (b.height + PAD * 2) / 2));
      } else if (s === "hover") size(HOVER, HOVER, HOVER);
      else if (s !== "label") size(RING, RING, RING);
    };

    const resolve = (target: EventTarget | null) => {
      const t = target instanceof Element ? target : null;
      if (!t) return apply("default");
      if (t.closest(TEXT_INPUT)) {
        releaseMagnet();
        return apply("hidden");
      }
      const text = t.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
      const snap = t.closest<HTMLElement>(SNAPPABLE);
      if (text) apply("label", null, text);
      else if (snap) {
        const b = snap.getBoundingClientRect();
        if (b.width <= 420 && b.height <= 140) apply("snap", snap);
        else apply("hover");
      } else if (t.closest(INTERACTIVE)) apply("hover");
      else apply("default");

      const m = t.closest<HTMLElement>("[data-magnetic]");
      if (m !== magnet) {
        releaseMagnet();
        if (m) {
          magnet = m;
          magnetRect = m.getBoundingClientRect();
          mx = gsap.quickTo(m, "x", { duration: 0.5, ease: "power3" });
          my = gsap.quickTo(m, "y", { duration: 0.5, ease: "power3" });
        }
      }
    };

    const follow = () => {
      if (snapEl && !snapEl.isConnected) apply("default");
      if (snapEl) {
        const b = snapEl.getBoundingClientRect();
        rx(b.left + b.width / 2 + (mouseX - (b.left + b.width / 2)) * 0.12);
        ry(b.top + b.height / 2 + (mouseY - (b.top + b.height / 2)) * 0.12);
      } else {
        rx(mouseX);
        ry(mouseY);
      }
      px(mouseX);
      py(mouseY);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!shown) {
        shown = true;
        html.classList.add("cursor-on");
        gsap.set([d, r, p], { x: mouseX, y: mouseY });
        gsap.to(d, { opacity: 1, duration: 0.3 });
        gsap.to(r, { opacity: 1, duration: 0.3 });
      }
      dx(mouseX);
      dy(mouseY);
      follow();
      if (magnetRect && mx && my) {
        mx((mouseX - (magnetRect.left + magnetRect.width / 2)) * 0.35);
        my((mouseY - (magnetRect.top + magnetRect.height / 2)) * 0.35);
      }
    };
    const onOver = (e: PointerEvent) => {
      lastTarget = e.target;
      resolve(e.target);
    };
    const onDown = () => {
      if (state === "hidden") return;
      gsap.to(r, { scale: 0.85, duration: 0.2, ease: "expo.out" });
      gsap.to(p, { scale: 0.92, duration: 0.2, ease: "expo.out", overwrite: "auto" });
    };
    const onUp = () => {
      gsap.to(r, { scale: 1, duration: 0.4, ease: "expo.out" });
      resolve(lastTarget);
    };
    const onLeave = () => {
      shown = false;
      releaseMagnet();
      gsap.to([d, r, p], { opacity: 0, duration: 0.3 });
      html.classList.remove("cursor-on");
    };
    const onScroll = () => {
      if (magnet) magnetRect = magnet.getBoundingClientRect();
      if (state === "snap") follow();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    html.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      html.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      html.classList.remove("cursor-on");
    };
  }, []);

  return (
    <div aria-hidden="true">
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
      <div ref={pill} className="cursor-pill">
        <span ref={pillText} />
      </div>
    </div>
  );
}
