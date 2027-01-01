"use client";
import { useEffect, useRef } from "react";
import { usePaused } from "@/components/motion-toggle";

/** Drifting nodes that link up when close, brighter near the pointer. Draws only while on screen. */
export function AboutBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  const paused = usePaused();
  useEffect(() => {
    const el = ref.current!, c = el.getContext("2d")!, host = el.parentElement!;
    const still = paused || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, last = 0, on = false, mx = -999, my = -999, dots: { x: number; y: number; a: number; s: number; r: number }[] = [];
    const LINK = 150;
    const draw = (dt: number) => {
      c.clearRect(0, 0, w, h);
      for (const p of dots) {
        p.x = (p.x + Math.cos(p.a) * p.s * dt + w) % w; p.y = (p.y + Math.sin(p.a) * p.s * dt + h) % h;
      }
      for (let i = 0; i < dots.length; i++) {
        const p = dots[i], near = Math.max(0, 1 - Math.hypot(p.x - mx, p.y - my) / 240);
        for (let k = i + 1; k < dots.length; k++) {
          const q = dots[k], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < LINK) { c.strokeStyle = `rgba(59,130,246,${(1 - d / LINK) * (0.2 + near * 0.4)})`; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); }
        }
        c.fillStyle = `rgba(59,130,246,${0.3 + near * 0.5})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
      }
    };
    const frame = (now: number) => { raf = 0; if (!on) return; if (now - last > 30) { draw(Math.min((now - last) / 1000, 0.06)); last = now; } raf = requestAnimationFrame(frame); };
    const size = new ResizeObserver(() => {
      w = el.clientWidth; h = el.clientHeight; el.width = w; el.height = h;
      const want = Math.min(64, Math.round((w * h) / 21000));
      while (dots.length < want) dots.push({ x: Math.random() * w, y: Math.random() * h, a: Math.random() * 7, s: 7 + Math.random() * 11, r: Math.random() < 0.25 ? 2.6 : 1.5 });
      dots = dots.slice(0, want); for (const p of dots) { p.x %= w || 1; p.y %= h || 1; }
      draw(0);
    });
    const seen = new IntersectionObserver((es) => { const e = es.at(-1)!; on = e.isIntersecting && !still; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const r = el.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    size.observe(el); seen.observe(el); host.addEventListener("pointermove", move);
    return () => { on = false; cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); host.removeEventListener("pointermove", move); };
  }, [paused]);
  return <canvas ref={ref} aria-hidden className="ab-canvas" />;
}
