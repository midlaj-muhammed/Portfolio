"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import ContactForm from "@/components/sections/ContactForm";
import { lockScroll } from "@/components/motion/SmoothScroll";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { serif } from "@/lib/fonts";
import { announcePlane } from "@/lib/plane-events";
import { profile } from "@/content/profile";
import { asset } from "@/lib/asset";

type Phase = "idle" | "drag" | "flying" | "hit";
type Vec = { x: number; y: number };
type Bit = { x: number; y: number; vx: number; vy: number; rot: number; vr: number; c: string; life: number };

const STEPS = ["Pull back", "Aim at the mailbox", "Let go"];
const BITS = ["#ffd27a", "#ffffff", "#ff8a65", "#b9a7ff", "#7cf0b0"];
// Fork tips / mailbox geometry as fractions of each cut-out image box.
const SLING = { tipL: { x: 0.094, y: 0.03 }, tipR: { x: 0.889, y: 0.04 } };
const MAIL = { door: { x: 0.2, y: 0.315 }, box: { x0: -0.02, x1: 0.74, y0: 0.15, y1: 0.47 }, ring: { x: 0.4, y: 0.31, r: 0.64 } };
const TWINKLES = [
  [8, 14, 2], [17, 34, 1.5], [26, 9, 2.5], [38, 21, 1.5], [47, 7, 2], [56, 30, 1.5], [63, 15, 2.5],
  [71, 26, 1.5], [79, 6, 2], [91, 19, 2], [33, 44, 1.5], [52, 48, 2], [88, 38, 1.5], [12, 52, 1.5],
] as const;

export default function Contact() {
  const stage = useRef<HTMLDivElement>(null);
  const skyWindow = useRef<HTMLDivElement>(null);
  const daySky = useRef<HTMLDivElement>(null);
  const sunGlow = useRef<HTMLDivElement>(null);
  const golden = useRef<HTMLDivElement>(null);
  const dusk = useRef<HTMLDivElement>(null);
  const nightSky = useRef<HTMLDivElement>(null);
  const nightFx = useRef<HTMLDivElement>(null);
  const gameCanvas = useRef<HTMLCanvasElement>(null);
  const sling = useRef<HTMLDivElement>(null);
  const mail = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const api = useRef<{ reset: () => void; autoThrow: () => void } | null>(null);

  const [step, setStep] = useState(0);
  const [throws, setThrows] = useState(0);
  const [stuck, setStuck] = useState(false);
  const [hit, setHit] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [open, setOpen] = useState<null | "delivered" | "skipped">(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Hold the sky still while the section slides over it, so arrival reveals the sunrise horizon first.
        gsap.fromTo(
          skyWindow.current,
          { y: () => -window.innerHeight },
          {
            y: 0,
            ease: "none",
            scrollTrigger: { trigger: stage.current, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
          },
        );

        // Morning on arrival, golden hour, dusk, then full night exactly when the section fills the screen.
        const day = gsap.timeline({ paused: true, defaults: { ease: "none" } });
        day
          .fromTo(daySky.current, { scale: 1.06 }, { scale: 1, duration: 1 }, 0)
          .fromTo(sunGlow.current, { opacity: 0.55, yPercent: 8 }, { opacity: 1, yPercent: 0, duration: 0.35, ease: "sine.out" }, 0)
          .to(sunGlow.current, { opacity: 0, yPercent: 10, duration: 0.33, ease: "sine.in" }, 0.42)
          .fromTo(golden.current, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: "sine.inOut" }, 0.2)
          .to(golden.current, { opacity: 0, duration: 0.25, ease: "sine.inOut" }, 0.5)
          .fromTo(nightSky.current, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.54, ease: "sine.inOut" }, 0.38)
          .fromTo(dusk.current, { opacity: 0 }, { opacity: 0.85, duration: 0.28, ease: "sine.inOut" }, 0.42)
          .to(dusk.current, { opacity: 0, duration: 0.3, ease: "sine.inOut" }, 0.7)
          .fromTo(nightFx.current, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: "power2.in" }, 0.72);

        const clock = { p: 0 };
        const show = () => day.progress(clock.p);
        const timeTo = (p: number, lapse: boolean) =>
          gsap.to(clock, {
            p,
            duration: lapse ? 1.6 : 0.35,
            ease: lapse ? "sine.inOut" : "power2.out",
            overwrite: true,
            onUpdate: show,
          });
        const st = ScrollTrigger.create({
          trigger: stage.current,
          start: "top bottom",
          end: "top top",
          // Big jumps (header link, deep link, fast fling) play as a short time-lapse instead of snapping.
          onUpdate: (self) => timeTo(self.progress, Math.abs(self.progress - clock.p) > 0.5),
        });
        show();
        if (st.progress > 0) timeTo(st.progress, true);
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set([nightSky.current, nightFx.current], { opacity: 1 });
      });
    },
    { scope: stage },
  );

  useEffect(() => {
    const st = stage.current;
    const cv = gameCanvas.current;
    const ctx = cv?.getContext("2d");
    const hd = handle.current;
    if (!st || !cv || !ctx || !hd || !sling.current || !mail.current) return;
    const slingEl = sling.current;
    const mailEl = mail.current;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const sans = getComputedStyle(document.documentElement).getPropertyValue("--font-geist").trim() || "sans-serif";

    const tipL: Vec = { x: 0, y: 0 };
    const tipR: Vec = { x: 0, y: 0 };
    const anchor: Vec = { x: 0, y: 0 };
    const door: Vec = { x: 0, y: 0 };
    const ring = { x: 0, y: 0, r: 0 };
    const box = { x0: 0, x1: 0, y0: 0, y1: 0 };
    const pull: Vec = { x: 0, y: 0 };
    const plane = { x: 0, y: 0, vx: 0, vy: 0, angle: -0.5, scale: 1 };
    let w = 0;
    let h = 0;
    let s = 1;
    let maxPull = 140;
    let k = 6;
    let g = 1500;
    let phase: Phase = "idle";
    let onTarget = false;
    let trail: Vec[] = [];
    let bits: Bit[] = [];
    let hitT = 0;
    let floatT = -1;
    let t = 0;
    let closest = Infinity;
    let crossY: number | null = null;
    let thrown = 0;
    let misses = 0;
    let raf = 0;
    let running = false;
    let last = 0;
    let toastTimer = 0;
    let openTimer = 0;

    const say = (msg: string) => {
      setToast(msg);
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => setToast(null), 2200);
    };

    const reset = () => {
      phase = "idle";
      plane.scale = 1;
      plane.vx = plane.vy = 0;
      trail = [];
      onTarget = false;
      setStep(0);
    };

    const sizeCanvas = (c: HTMLCanvasElement, context: CanvasRenderingContext2D) => {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const layout = () => {
      const r = st.getBoundingClientRect();
      w = r.width;
      h = r.height;
      sizeCanvas(cv, ctx);
      const rel = (el: HTMLElement) => {
        const b = el.getBoundingClientRect();
        return new DOMRect(b.left - r.left, b.top - r.top, b.width, b.height);
      };
      const sl = rel(slingEl);
      const mb = rel(mailEl);
      s = Math.min(Math.max(sl.height / 210, 0.7), 1.2);
      tipL.x = sl.x + SLING.tipL.x * sl.width;
      tipL.y = sl.y + SLING.tipL.y * sl.height;
      tipR.x = sl.x + SLING.tipR.x * sl.width;
      tipR.y = sl.y + SLING.tipR.y * sl.height;
      anchor.x = (tipL.x + tipR.x) / 2;
      anchor.y = (tipL.y + tipR.y) / 2 + 6 * s;
      door.x = mb.x + MAIL.door.x * mb.width;
      door.y = mb.y + MAIL.door.y * mb.height;
      box.x0 = mb.x + MAIL.box.x0 * mb.width;
      box.x1 = mb.x + MAIL.box.x1 * mb.width;
      box.y0 = mb.y + MAIL.box.y0 * mb.height;
      box.y1 = mb.y + MAIL.box.y1 * mb.height;
      ring.x = mb.x + MAIL.ring.x * mb.width;
      ring.y = mb.y + MAIL.ring.y * mb.height;
      ring.r = MAIL.ring.r * mb.width;
      maxPull = Math.min(Math.max(sl.height * 0.72, 110), 170);
      g = 1500 * s;
      const dx = door.x - anchor.x;
      const rise = Math.min(anchor.y - door.y, dx * 0.6);
      // Max power = 1.3x a perfect 45° throw, so a ~75% pull lands on any screen.
      k = (1.3 * Math.sqrt((g * dx * dx) / (dx - rise))) / maxPull;
      Object.assign(hd.style, { left: `${anchor.x}px`, top: `${anchor.y}px` });
      if (hint.current) Object.assign(hint.current.style, { left: `${Math.max(sl.x + sl.width * 0.3, 64)}px`, top: `${sl.y - 46}px` });
      if (tag.current) Object.assign(tag.current.style, { left: `${ring.x}px`, top: `${ring.y - ring.r - 38}px` });
      if (phase !== "hit") reset();
      draw();
    };

    const hitAt = (x: number, y: number) =>
      Math.hypot(x - door.x, y - door.y) < Math.max(40 * s, 34) || (x > box.x0 && x < box.x1 && y > box.y0 && y < box.y1);

    const predict = (vx: number, vy: number) => {
      for (let tt = 0.03; tt < 2.4; tt += 0.03) {
        const x = anchor.x + vx * tt;
        const y = anchor.y + vy * tt + 0.5 * g * tt * tt;
        if (hitAt(x, y)) return true;
        if (x > w || y > h) return false;
      }
      return false;
    };

    const launch = (vx: number, vy: number) => {
      plane.x = anchor.x;
      plane.y = anchor.y;
      plane.vx = vx;
      plane.vy = vy;
      phase = "flying";
      trail = [];
      closest = Infinity;
      crossY = null;
      thrown++;
      setStep(2);
      setThrows((n) => n + 1);
    };

    const autoThrow = () => {
      if (phase !== "idle") return;
      const T = 1;
      launch((door.x + 6 * s - anchor.x) / T, (door.y - anchor.y - 0.5 * g * T * T) / T);
    };

    const burst = () => {
      for (let i = 0; i < 64; i++) {
        bits.push({
          x: door.x + 20 * s,
          y: door.y - 10 * s,
          vx: (Math.random() - 0.5) * 560 * s,
          vy: (-Math.random() * 560 - 180) * s,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 12,
          c: BITS[i % BITS.length],
          life: 1.3 + Math.random() * 0.6,
        });
      }
    };

    const update = (dt: number) => {
      t += dt;
      if (phase === "idle") {
        let ox = 0;
        let oy = 0;
        if (!reduce && thrown === 0) {
          // demo pull: shows the gesture until the first throw
          const c = (t % 3.4) / 3.4;
          const e = c < 0.4 ? Math.sin((c / 0.4) * Math.PI) : 0;
          ox = -0.78 * 42 * s * e;
          oy = 0.62 * 42 * s * e;
        }
        plane.x = anchor.x + ox;
        plane.y = anchor.y + oy + Math.sin(t * 2.4) * 2 * s;
        plane.angle = -0.5;
      } else if (phase === "flying") {
        plane.vy += g * dt;
        plane.x += plane.vx * dt;
        plane.y += plane.vy * dt;
        plane.angle = Math.atan2(plane.vy, plane.vx);
        closest = Math.min(closest, Math.hypot(plane.x - door.x, plane.y - door.y));
        if (crossY === null && plane.x >= door.x) crossY = plane.y;
        trail.push({ x: plane.x, y: plane.y });
        if (trail.length > 40) trail.shift();
        if (hitAt(plane.x, plane.y)) {
          phase = "hit";
          hitT = 0;
          floatT = 0;
          misses = 0;
          burst();
          setHit(true);
          announcePlane("delivered");
          setStuck(false);
          openTimer = window.setTimeout(() => setOpen("delivered"), 850);
        } else if (plane.x > w + 80 || plane.x < -80 || plane.y > h + 80) {
          misses++;
          if (misses >= 3) {
            setStuck(true);
            say("Tricky one. Tap Auto-aim and I'll throw it for you.");
          } else if (closest < 90 * s) say("So close! Tiny adjustment.");
          else if (crossY === null) say("Too short. Pull back further.");
          else if (crossY > door.y) say("Too low. Aim a little higher.");
          else say("Too high. Ease off a little.");
          reset();
        }
      } else if (phase === "hit") {
        hitT += dt;
        plane.x += (door.x - plane.x) * 0.25;
        plane.y += (door.y - plane.y) * 0.25;
        plane.scale = Math.max(0, 1 - hitT / 0.3);
      }
      if (floatT >= 0) floatT = floatT > 1.4 ? -1 : floatT + dt;
      bits = bits.filter((b) => {
        b.life -= dt;
        b.vy += g * 0.55 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vr * dt;
        return b.life > 0 && b.y < h + 20;
      });
    };

    const line = (a: Vec, b: Vec) => {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };
    const dot = (x: number, y: number, r: number) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawPlane = () => {
      if (plane.scale <= 0) return;
      ctx.save();
      ctx.translate(plane.x, plane.y);
      ctx.rotate(plane.angle);
      const z = plane.scale * s * 1.25;
      ctx.scale(z, z);
      ctx.lineJoin = "round";
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(60,50,110,0.55)";
      ctx.shadowColor = "rgba(10,6,40,0.35)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = "#fbf8f2";
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(-18, -16);
      ctx.lineTo(-9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.stroke();
      ctx.fillStyle = "#ddd7ea";
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-18, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(60,50,110,0.35)";
      line({ x: 26, y: 0 }, { x: -12, y: -4 });
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      if (phase !== "hit") {
        const pulse = (t * 0.55) % 1;
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r * 0.84, 0, Math.PI * 2);
        ctx.stroke();
        ctx.save();
        ctx.setLineDash([4, 6]);
        ctx.lineDashOffset = -t * 18;
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = `rgba(255,255,255,${0.3 * (1 - pulse)})`;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r + pulse * 28 * s, 0, Math.PI * 2);
        ctx.stroke();
      }

      const loaded = phase === "idle" || phase === "drag";
      const pouch = loaded
        ? { x: plane.x - Math.cos(plane.angle) * 10 * s, y: plane.y - Math.sin(plane.angle) * 10 * s }
        : { x: anchor.x, y: anchor.y + 4 * s };
      ctx.lineCap = "round";
      ctx.strokeStyle = "#5b3a22";
      ctx.lineWidth = 3.4 * s;
      line(tipR, pouch);

      if (phase === "drag") {
        const vx = -pull.x * k;
        const vy = -pull.y * k;
        for (let i = 1; i <= 32; i++) {
          const tt = i * 0.045;
          ctx.fillStyle = onTarget ? `rgba(124,240,176,${(1 - i / 32) * 0.95})` : `rgba(255,255,255,${(1 - i / 32) * 0.75})`;
          dot(anchor.x + vx * tt, anchor.y + vy * tt + 0.5 * g * tt * tt, (onTarget ? 2.6 : 2.1) * s);
        }
        const p = Math.hypot(pull.x, pull.y) / maxPull;
        ctx.lineWidth = 3 * s;
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.beginPath();
        ctx.arc(anchor.x, anchor.y, 54 * s, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = onTarget ? "#7cf0b0" : "#ffd27a";
        ctx.beginPath();
        ctx.arc(anchor.x, anchor.y, 54 * s, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
        ctx.stroke();
      }
      trail.forEach((p, i) => {
        if (i % 2) return;
        ctx.fillStyle = `rgba(255,255,255,${(i / trail.length) * 0.6})`;
        dot(p.x, p.y, 1.8 * s);
      });

      if (loaded) {
        ctx.fillStyle = "#4a2f1b";
        ctx.save();
        ctx.translate(pouch.x, pouch.y);
        ctx.rotate(plane.angle);
        ctx.beginPath();
        ctx.roundRect(-6 * s, -9 * s, 8 * s, 18 * s, 3 * s);
        ctx.fill();
        ctx.restore();
      }
      drawPlane();
      ctx.strokeStyle = "#6b4529";
      ctx.lineWidth = 3.4 * s;
      line(tipL, pouch);

      for (const b of bits) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.globalAlpha = Math.min(1, b.life);
        ctx.fillStyle = b.c;
        ctx.fillRect(-4.5 * s, -2.2 * s, 9 * s, 4.4 * s);
        ctx.restore();
      }
      if (floatT >= 0) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - floatT / 1.4);
        ctx.fillStyle = "#ffffff";
        ctx.font = `600 ${Math.max(15, 19 * s)}px ${sans}`;
        ctx.textAlign = "center";
        ctx.fillText("Delivered under the stars ✦", ring.x, ring.y - ring.r - 54 * s - floatT * 40 * s);
        ctx.restore();
      }
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      update(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const local = (e: PointerEvent) => {
      const r = st.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e: PointerEvent) => {
      if (phase !== "idle") return;
      e.preventDefault();
      hd.setPointerCapture(e.pointerId);
      phase = "drag";
      pull.x = pull.y = 0;
      plane.x = anchor.x;
      plane.y = anchor.y;
      setStep(1);
    };
    const onMove = (e: PointerEvent) => {
      if (phase !== "drag") return;
      const p = local(e);
      let dx = p.x - anchor.x;
      let dy = p.y - anchor.y;
      const len = Math.hypot(dx, dy);
      if (len > maxPull) {
        dx *= maxPull / len;
        dy *= maxPull / len;
      }
      pull.x = dx;
      pull.y = dy;
      plane.x = anchor.x + dx;
      plane.y = anchor.y + dy;
      if (len > 4) plane.angle = Math.atan2(-dy, -dx);
      onTarget = len > 18 * s && predict(-dx * k, -dy * k);
    };
    const onUp = () => {
      if (phase !== "drag") return;
      if (Math.hypot(pull.x, pull.y) < 18 * s) {
        reset();
        return;
      }
      launch(-pull.x * k, -pull.y * k);
    };

    api.current = {
      reset: () => {
        reset();
        setHit(false);
      },
      autoThrow,
    };

    hd.addEventListener("pointerdown", onDown);
    hd.addEventListener("pointermove", onMove);
    hd.addEventListener("pointerup", onUp);
    hd.addEventListener("pointercancel", onUp);
    const ro = new ResizeObserver(layout);
    ro.observe(st);
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(st);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.clearTimeout(toastTimer);
      window.clearTimeout(openTimer);
      hd.removeEventListener("pointerdown", onDown);
      hd.removeEventListener("pointermove", onMove);
      hd.removeEventListener("pointerup", onUp);
      hd.removeEventListener("pointercancel", onUp);
      api.current = null;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const fine = window.matchMedia("(pointer: fine)").matches;
    const first = dialog.current?.querySelector<HTMLInputElement>("input");
    if (fine && first) first.focus({ preventScroll: true });
    else dialog.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      api.current?.reset();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open]);

  const close = () => {
    setOpen(null);
    api.current?.reset();
  };

  const onHandleKey = (e: ReactKeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      api.current?.autoThrow();
    }
  };

  const glass = "rounded-full bg-white/15 text-white ring-1 ring-white/20 backdrop-blur-md";

  return (
    <section id="contact" className="relative">
      <div
        ref={stage}
        role="group"
        aria-label="Contact: paper plane mini game"
        className="relative h-[100svh] min-h-[700px] select-none overflow-hidden bg-[linear-gradient(180deg,#3d6fd9_0%,#8fb1f0_55%,#f6c28c_100%)] text-white"
      >
        <div ref={skyWindow} className="absolute inset-0 will-change-transform" aria-hidden="true">
          <div ref={daySky} className="absolute inset-0">
            <Image src={asset("/images/game/sky-day.webp")} alt="" fill sizes="100vw" className="object-cover object-[50%_100%]" />
          </div>
          <div
            ref={sunGlow}
            className="pointer-events-none absolute left-[77%] top-[70%] aspect-square w-[52vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,232,180,0.8)_0%,rgba(255,186,120,0.35)_26%,transparent_62%)] opacity-0 mix-blend-screen"
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,176,96,0.25)_0%,rgba(255,122,84,0.5)_68%,rgba(255,156,104,0.4)_100%)] opacity-0 mix-blend-soft-light" ref={golden} />
          <div ref={nightSky} className="absolute inset-0 opacity-0 will-change-[opacity,transform]">
            <Image src={asset("/images/game/sky-night.webp")} alt="" fill sizes="100vw" className="object-cover object-[50%_100%]" />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(34,18,104,0.6)_0%,rgba(150,62,140,0.35)_100%)] opacity-0 mix-blend-multiply" ref={dusk} />
          <div ref={nightFx} className="pointer-events-none absolute inset-0 opacity-0">
            {TWINKLES.map(([x, y, size], i) => (
              <span
                key={i}
                className="twinkle"
                style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${(i * 0.53) % 3.6}s` } as CSSProperties}
              />
            ))}
            <span className="shooting-star left-[64%] top-[9%]" />
            <span className="moon absolute right-[13%] top-[9%] size-[clamp(2.6rem,4.4vw,4.2rem)] text-[clamp(2.6rem,4.4vw,4.2rem)]" />
            {/* Fades into the same navy the footer starts with, so the two sections meet without a seam. */}
            <div className="absolute inset-x-0 bottom-0 h-[24%] bg-linear-to-b from-transparent via-[#0a1352]/60 to-[#0a1352]" />
          </div>
        </div>

        <div ref={sling} className="absolute bottom-[14%] left-[20%] h-[clamp(130px,23vh,230px)] -translate-x-1/2 sm:bottom-[9%] sm:left-[14%]">
          <Image
            src={asset("/images/game/slingshot.webp")}
            alt=""
            width={360}
            height={582}
            sizes="160px"
            className="h-full w-auto [mask-image:linear-gradient(to_bottom,#000_80%,transparent_99%)]"
          />
        </div>
        <div
          ref={mail}
          data-hit={hit ? "1" : "0"}
          className="group absolute bottom-[14%] left-[74%] h-[clamp(200px,37vh,360px)] -translate-x-1/2 sm:left-[82%]"
        >
          <span className="lantern-glow pointer-events-none absolute left-[87%] top-[44%] aspect-square w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-500 group-data-[hit=1]:scale-150" />
          <span data-plane-origin className="pointer-events-none absolute left-[20%] top-[31.5%] size-0" aria-hidden="true" />
          <Image
            src={asset("/images/game/mailbox.webp")}
            alt=""
            width={520}
            height={895}
            sizes="220px"
            className="relative h-full w-auto origin-bottom transition-transform duration-300 [mask-image:linear-gradient(to_bottom,#000_86%,transparent_99%)] group-data-[hit=1]:animate-[mail-bounce_0.6s_ease-out]"
          />
        </div>

        <canvas ref={gameCanvas} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />

        <div className="container-x relative z-10 pt-24 [text-shadow:0_2px_28px_rgba(18,22,90,0.35)] md:pt-28">
          <h2 className={`${serif.className} max-w-[13ch] text-[clamp(3rem,6.6vw,6.4rem)] leading-[0.98] tracking-[-0.01em]`}>
            Throw me a paper plane.
          </h2>
          <p className="mt-4 max-w-[40ch] text-[clamp(1rem,1.25vw,1.15rem)] leading-relaxed text-white/80">
            Write to me at{" "}
            <a href={`mailto:${profile.email}`} className="break-all font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
              {profile.email}
            </a>
            . Or, if you have a minute, pull the plane back and land it in my mailbox.
          </p>
          <ol className="mt-5 flex flex-wrap items-center gap-2" aria-label="How to play">
            {STEPS.map((label, i) => (
              <li
                key={label}
                aria-current={step === i ? "step" : undefined}
                className={`flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-semibold transition-colors duration-300 ${
                  step === i ? "bg-white text-ink shadow-lg" : "bg-white/15 text-white ring-1 ring-white/15 backdrop-blur-md"
                }`}
              >
                <span
                  className={`grid size-6 place-items-center rounded-full text-[11px] font-bold ${
                    step === i ? "bg-[#ff7a45] text-white" : "bg-white text-ink"
                  }`}
                >
                  {i + 1}
                </span>
                {label}
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => setOpen("skipped")}
                className="px-2 py-1.5 text-sm font-medium text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                Skip the game →
              </button>
            </li>
          </ol>
        </div>

        <div
          ref={handle}
          role="button"
          tabIndex={0}
          aria-label="Paper plane. Drag back and release to throw, or press Enter to auto-aim."
          onKeyDown={onHandleKey}
          data-cursor="Drag"
          className="absolute z-20 size-32 -translate-x-1/2 -translate-y-1/2 touch-none rounded-full [-webkit-touch-callout:none]"
        />
        <div
          ref={hint}
          aria-hidden="true"
          className={`pointer-events-none absolute z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/85 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur transition-opacity duration-300 ${
            step === 0 && throws === 0 && !open ? "opacity-100" : "opacity-0"
          }`}
        >
          Drag me back
        </div>
        <div
          ref={tag}
          aria-hidden="true"
          className="pointer-events-none absolute z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#ff7a45] px-3 py-1 text-xs font-semibold text-white shadow-lg after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-x-[5px] after:border-t-[6px] after:border-x-transparent after:border-t-[#ff7a45]"
        >
          My mailbox
        </div>

        {throws > 0 && (
          <div className={`absolute right-[4vw] top-24 z-20 px-4 py-1.5 text-sm font-semibold md:top-28 ${glass}`}>
            Throws <span className="text-[#ffb38a] tabular-nums">{throws}</span>
          </div>
        )}
        {stuck && (
          <button
            type="button"
            onClick={() => api.current?.autoThrow()}
            className="absolute right-[4vw] top-36 z-20 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-ink shadow-lg ring-4 ring-white/25 transition-transform hover:scale-105 md:top-40"
          >
            ✦ Auto-aim
          </button>
        )}

        <div
          role="status"
          className={`pointer-events-none absolute left-1/2 top-[46%] z-30 max-w-[88%] -translate-x-1/2 px-4 py-2 text-center text-sm font-medium shadow-lg transition-all duration-300 ${glass} ${
            toast ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
          }`}
        >
          {toast}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[95] flex items-end justify-center sm:items-center sm:p-6" data-lenis-prevent>
          <button type="button" tabIndex={-1} aria-label="Close" onClick={close} className="sheet-fade absolute inset-0 bg-[#0b0930]/55 backdrop-blur-sm" />
          <div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-card-title"
            tabIndex={-1}
            className="sheet-in relative max-h-[92svh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-[28px] bg-card p-6 pb-8 text-ink shadow-2xl outline-none sm:rounded-[28px] sm:p-8"
          >
            <span className="mx-auto -mt-2 mb-5 block h-1 w-10 rounded-full bg-ink/15 sm:hidden" aria-hidden="true" />
            <div className="flex items-center justify-between gap-4">
              {open === "delivered" ? (
                <span className="grid size-10 place-items-center rounded-full bg-[#ff7a45] text-lg text-white" aria-hidden="true">
                  ✓
                </span>
              ) : (
                <span className="label text-muted">Contact</span>
              )}
              <button
                type="button"
                onClick={close}
                className="shrink-0 rounded-full border border-line px-3 py-1.5 text-sm transition-colors hover:bg-ink hover:text-paper"
              >
                {open === "delivered" ? "Throw another" : "Close"}
              </button>
            </div>
            <h3 id="contact-card-title" className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
              {open === "delivered" ? "Delivered under the stars." : "Straight to the point. I like it."}
            </h3>
            <p className="mt-1 text-muted">
              Now tell me what it says. I reply from <span className="break-all">{profile.email}</span>.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
