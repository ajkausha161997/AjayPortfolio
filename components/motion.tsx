"use client";
import { LazyMotion, domAnimation, m, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef } from "react";

/** Pulls its child gently toward a mouse pointer. */
export function Magnetic({ children }: { children: React.ReactNode }) {
  const calm = useReducedMotion();
  const o = { stiffness: 260, damping: 18 };
  const x = useSpring(useMotionValue(0), o), y = useSpring(useMotionValue(0), o);
  return (
    <LazyMotion features={domAnimation} strict>
      <m.span className="inline-flex" style={{ x, y }}
        onPointerMove={(e: React.PointerEvent<HTMLSpanElement>) => {
          if (calm || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          x.set((e.clientX - r.left - r.width / 2) * 0.18); y.set((e.clientY - r.top - r.height / 2) * 0.28);
        }}
        onPointerLeave={() => { x.set(0); y.set(0); }}>{children}</m.span>
    </LazyMotion>
  );
}

/** Counts an element up to its value, then settles with a small bounce. Returns a cleanup. */
export function countUp(el: HTMLElement, value: string) {
  const n = parseFloat(value), tail = value.replace(/^[\d.]+/, ""), dp = value.includes(".") ? 1 : 0;
  if (n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-paused")) return () => {};
  const t0 = performance.now(), ms = n < 12 ? 600 : 950;
  const step = (t: number) => {
    const p = Math.min((t - t0) / ms, 1);
    el.textContent = p < 1 ? (n * (1 - (1 - p) ** 3)).toFixed(dp) + tail : value;
    if (p < 1) raf = requestAnimationFrame(step);
    else el.animate({ transform: ["scale(1)", "scale(1.14)", "scale(.97)", "scale(1)"] }, { duration: 420, easing: "ease-out" });
  };
  let raf = requestAnimationFrame(step);
  return () => { cancelAnimationFrame(raf); el.textContent = value; };
}

/** Counts up once when scrolled to. The server sends the final value, so it is right without JavaScript. */
export function Stat({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let stop = () => {};
    const seen = new IntersectionObserver((es) => { const e = es.at(-1)!; if (e.isIntersecting) { seen.disconnect(); stop = countUp(ref.current!, value); } });
    seen.observe(ref.current!);
    return () => { seen.disconnect(); stop(); };
  }, [value]);
  return <span ref={ref} className="inline-block origin-left tabular-nums">{value}</span>;
}
