"use client";
import { useEffect, useRef } from "react";
import { usePaused } from "@/components/motion-toggle";

/** Slow network waves with packets riding them. Draws only while on screen. */
export function CareerBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  const paused = usePaused();
  useEffect(() => {
    const el = ref.current!, c = el.getContext("2d")!;
    const still = paused || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, t = Number(el.dataset.t ?? 8), last = 0, on = false;
    const wave = (x: number, i: number) => h * (0.3 + i * 0.11) + Math.sin(x * 0.0042 + t * (0.28 + i * 0.07) + i * 1.7) * (26 + i * 9) + Math.sin(x * 0.011 - t * 0.22 + i) * 9;
    const draw = () => {
      c.clearRect(0, 0, w, h); c.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        c.strokeStyle = i % 2 ? "rgba(56,189,248,.17)" : "rgba(59,130,246,.22)"; c.beginPath();
        for (let x = 0; x <= w + 12; x += 12) c[x ? "lineTo" : "moveTo"](x, wave(x, i));
        c.stroke();
        const n = w < 700 ? 3 : 8;
        for (let k = 0; k < n; k++) {
          const x = (((k + i * 0.37) / n + t * (0.012 + i * 0.003)) % 1) * w;
          c.fillStyle = `rgba(125,211,252,${0.35 + 0.35 * Math.sin(t * 1.3 + k * 2 + i)})`;
          c.beginPath(); c.arc(x, wave(x, i), k % 3 ? 1.5 : 2.4, 0, 7); c.fill();
        }
      }
    };
    const frame = (now: number) => { raf = 0; if (!on) return; if (now - last > 30) { t += Math.min((now - last) / 1000, 0.06); last = now; draw(); } raf = requestAnimationFrame(frame); };
    const size = new ResizeObserver(() => { w = el.clientWidth; h = el.clientHeight; el.width = w; el.height = h; draw(); });
    const seen = new IntersectionObserver((es) => { const e = es.at(-1)!; on = e.isIntersecting && !still; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
    size.observe(el); seen.observe(el);
    return () => { on = false; el.dataset.t = String(t); cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); };
  }, [paused]);
  return <canvas ref={ref} aria-hidden className="j-canvas" />;
}
