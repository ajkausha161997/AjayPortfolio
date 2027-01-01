"use client";
import { useEffect, useRef, useState } from "react";
import { usePaused } from "@/components/motion-toggle";
import { LAND_BITS, LAND_POINTS } from "@/lib/land";

/** What the simulation finds, and how each one is closed. Illustrative: not taken from real engagements. */
const findings = [
  ["Broken object-level authorization", "Ownership check on every request"],
  ["SQL injection", "Parameterised queries"],
  ["Secret committed to code", "Key rotated, scanning enabled"],
  ["Over-privileged cloud role", "Scoped to least privilege"],
  ["Stored cross-site scripting", "Output encoding and a strict CSP"],
  ["Missing certificate pinning", "Pinning added and verified"],
  ["Vulnerable dependency", "Upgraded, build gate added"],
];

type V = [number, number, number];
type Spot = { at: V; age: number };
const vec = (lat: number, lon: number): V => { const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180; return [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)]; };
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const HOME = vec(28.46, 77.03); // Gurugram
const FLY = 1.7, OPEN = 1.9, REST = 1.1; // seconds: probe in flight, weakness open, pause after closing

function landDots(): V[] {
  const raw = atob(LAND_BITS), out: V[] = [];
  for (let i = 0; i < LAND_POINTS; i++) {
    if (!((raw.charCodeAt(i >> 3) >> (i & 7)) & 1)) continue;
    const z = 1 - (2 * (i + 0.5)) / LAND_POINTS, r = Math.sqrt(1 - z * z), a = (i * 137.50776405003785 * Math.PI) / 180;
    out.push([r * Math.cos(a), r * Math.sin(a), z]);
  }
  return out;
}

export function Globe() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(false);
  const wake = useRef(() => {});
  const paused = usePaused();
  const [log, setLog] = useState({ n: 0, closed: false });

  useEffect(() => {
    const el = canvas.current!, ctx = el.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = landDots();
    const pick = (): V => { for (;;) { const p = dots[(Math.random() * dots.length) | 0], d = dot(p, HOME); if (d > 0.35 && d < 0.93) return p; } };
    // A few already closed, so the first frame (and the still version) tells the story.
    const spots: Spot[] = [vec(51, 9), vec(1, 37), vec(36, 128), vec(-25, 134), vec(25, 45)].map((at) => ({ at, age: 9 }));
    let target = pick(), clock = 0, n = 0, phase = 0, t = 0, size = 0, raf = 0, last = 0, visible = false, nudge = 0, aim = 0;
    let c = { bg: "", ink: "", mut: "", hi: "", ok: "", edge: "", warn: "" };

    const colours = () => {
      const s = getComputedStyle(el), g = (k: string) => s.getPropertyValue(k).trim();
      c = { bg: g("--bg"), ink: g("--ink"), mut: g("--mut"), hi: g("--hi"), ok: g("--ok"), edge: g("--edge"), warn: g("--warn") };
    };
    const resize = () => {
      size = el.clientWidth;
      const d = Math.min(devicePixelRatio, 2);
      el.width = el.height = Math.round(size * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };

    const draw = () => {
      const lon = ((66 + Math.sin(t * 0.16) * 30 + nudge) * Math.PI) / 180, tilt = 0.34;
      const cl = Math.cos(lon), sl = Math.sin(lon), ct = Math.cos(tilt), st = Math.sin(tilt);
      const grow = calm ? 1 : 1 - (1 - Math.min(t / 1.4, 1)) ** 3;
      const mid = size / 2, R = size * 0.455 * (0.9 + 0.1 * grow);
      const at = ([x, y, z]: V, h = 1): V => { const a = x * cl + y * sl; return [mid + (y * cl - x * sl) * R * h, mid - (z * ct - a * st) * R * h, (z * st + a * ct) * h]; };
      const ring = (x: number, y: number, r: number, col: string, alpha: number, w = 1.5) => { ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, Math.max(r, 0), 0, 7); ctx.stroke(); };
      const disc = (x: number, y: number, r: number, col: string, alpha = 1) => { ctx.globalAlpha = alpha; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
      /** Draws part of the raised arc from home to p, skipping what is behind the globe. */
      const arc = (p: V, from: number, to: number, col: string, alpha: number, w: number) => {
        const om = Math.acos(Math.min(dot(HOME, p), 1)), so = Math.sin(om), steps = 36;
        ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
        let pen = false, tip: V = [0, 0, 0];
        for (let i = 0; i <= steps; i++) {
          const k = from + ((to - from) * i) / steps, a = Math.sin((1 - k) * om) / so, b = Math.sin(k * om) / so;
          tip = at([HOME[0] * a + p[0] * b, HOME[1] * a + p[1] * b, HOME[2] * a + p[2] * b], 1 + Math.sin(k * Math.PI) * om * 0.2);
          if (tip[2] < 0 && Math.hypot(tip[0] - mid, tip[1] - mid) < R) { pen = false; continue; }
          if (pen) ctx.lineTo(tip[0], tip[1]); else ctx.moveTo(tip[0], tip[1]);
          pen = true;
        }
        ctx.stroke();
        return tip;
      };

      ctx.clearRect(0, 0, size, size);
      const halo = ctx.createRadialGradient(mid, mid, R * 0.9, mid, mid, size / 2);
      halo.addColorStop(0, c.hi); halo.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.16 * grow; ctx.fillStyle = halo; ctx.fillRect(0, 0, size, size);
      ctx.globalCompositeOperation = "destination-out"; disc(mid, mid, R, "#000"); ctx.globalCompositeOperation = "source-over";
      disc(mid, mid, R, c.bg, 0.72); // keeps the globe readable over the film
      ring(mid, mid, R, c.edge, 0.9 * grow, 1);
      const lit = ctx.createRadialGradient(mid - R * 0.35, mid - R * 0.45, 0, mid, mid, R);
      lit.addColorStop(0, c.hi); lit.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.14 * grow; ctx.fillStyle = lit; ctx.beginPath(); ctx.arc(mid, mid, R, 0, 7); ctx.fill();

      const s = Math.max(size / 250, 1.5);
      ctx.fillStyle = c.mut;
      for (const d of dots) { const p = at(d); if (p[2] <= 0.02) continue; ctx.globalAlpha = (0.3 + p[2] * 0.7) * grow; ctx.fillRect(p[0] - s / 2, p[1] - s / 2, s, s); }

      for (const sp of spots) {
        const p = at(sp.at), fade = Math.min(1, Math.max(p[2] * 5, 0));
        arc(sp.at, 0, 1, c.ok, 0.5 * grow, 1.25);
        if (!fade) continue;
        disc(p[0], p[1], 3.2, c.ok, fade * grow);
        if (sp.age < 1) { ring(p[0], p[1], 5 + sp.age * 34, c.ok, (1 - sp.age) * fade, 2); ring(p[0], p[1], 5 + sp.age * 18, c.ok, (1 - sp.age) * fade, 2); }
      }
      if (!calm && grow > 0.9) {
        if (phase === 0) { const k = Math.min(clock / FLY, 1), e = k * k * (3 - 2 * k), tip = arc(target, Math.max(0, e - 0.4), e, c.hi, 1, 2.5); disc(tip[0], tip[1], 4, c.ink); }
        if (phase === 1) { const p = at(target), b = (clock * 1.3) % 1; arc(target, 0, 1, c.warn, 0.85, 1.75); disc(p[0], p[1], 4.5, c.warn); ring(p[0], p[1], 5 + b * 20, c.warn, 1 - b, 2); }
      }
      const h = at(HOME);
      disc(h[0], h[1], 5, c.ink, grow); ring(h[0], h[1], 10, c.hi, grow, 2);
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now; t += dt; nudge += (aim - nudge) * 0.05;
      spots.forEach((s) => (s.age += dt));
      if (t > 1.3) clock += dt;
      if (phase === 0 && clock > FLY) { phase = 1; clock = 0; setLog({ n, closed: false }); }
      else if (phase === 1 && clock > OPEN) { phase = 2; clock = 0; spots.push({ at: target, age: 0 }); if (spots.length > 9) spots.shift(); setLog({ n, closed: true }); }
      else if (phase === 2 && clock > REST) { phase = 0; clock = 0; n = (n + 1) % findings.length; target = pick(); }
      draw(); run();
    };
    const run = () => { if (!raf && visible && !calm && !pausedRef.current) raf = requestAnimationFrame(frame); };
    wake.current = () => { last = performance.now(); run(); };

    if (calm) setLog({ n: 0, closed: true });
    colours(); resize(); draw();
    const seen = new IntersectionObserver((es) => { const e = es.at(-1)!; visible = e.isIntersecting; wake.current(); });
    const sized = new ResizeObserver(() => { resize(); draw(); });
    const themed = new MutationObserver(() => { colours(); draw(); });
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") aim = (0.5 - e.clientX / innerWidth) * 24; };
    seen.observe(el); sized.observe(el); themed.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    addEventListener("pointermove", move, { passive: true });
    return () => { visible = false; cancelAnimationFrame(raf); seen.disconnect(); sized.disconnect(); themed.disconnect(); removeEventListener("pointermove", move); };
  }, []);

  useEffect(() => { pausedRef.current = paused; if (!paused) wake.current(); }, [paused]);

  const [issue, fix] = findings[log.n];
  return (
    <div>
      <canvas ref={canvas} role="img" aria-label="Illustration: probes travel from Gurugram across a globe. Each finds a weakness, which is then closed." className="block aspect-square w-full" />
      <div className="mt-2 flex items-center gap-4 border-t border-line pt-3">
        <p aria-hidden className="min-h-12 flex-1 leading-6" data-log={log.closed ? "closed" : "found"}>
          <span className={`flex items-center gap-2 font-medium ${log.closed ? "text-ok" : "text-warn"}`}><span className="size-2 rounded-full bg-current" />{log.closed ? "Closed" : "Found"}</span>
          <span key={`${log.n}${log.closed}`} className="log-in block text-mut">{log.closed ? fix : issue}</span>
        </p>
        <span className="text-[15px] text-mut">Simulation</span>
      </div>
    </div>
  );
}
