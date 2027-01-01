"use client";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { allRoutes, pointOn, type Applied, type NodeId } from "@/lib/routes";

export type LabModel = { applied: Applied; selected: NodeId | null };
export type LabFx = { burst: (x: number, y: number, colours: string[], count: number, speed: number) => void; from: (ms: number) => void };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string; r: number };
const SEG = 1.15, STOP = 0.62; // seconds per connection; how far along a packet meets a protected component

/**
 * Packets travelling the five routes. An open route carries a packet all the way to the data.
 * A closed one sends a probe that breaks up against the protection. Draws only while `run` is true.
 */
export function LabCanvas({ model, run, onArrive, fx }: { model: React.RefObject<LabModel>; run: boolean; onArrive: (id: NodeId) => void; fx: Ref<LabFx> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sparks = useRef<Spark[]>([]), startAt = useRef(0);
  const packets = useRef(allRoutes.map((route, i) => ({ route, seg: 0, t: 0, wait: i * 0.75 })));
  useImperativeHandle(fx, () => ({
    burst(px, py, colours, count, speed) {
      const el = ref.current!, x = (px / 100) * el.clientWidth, y = (py / 100) * el.clientHeight;
      for (let i = 0; i < count; i++) { const a = Math.random() * 6.28, v = speed * (0.35 + Math.random() * 0.65); sparks.current.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: colours[i % colours.length], r: 1.2 + Math.random() * 1.8 }); }
    },
    from(ms) { startAt.current = performance.now() + ms; },
  }), []);

  useEffect(() => {
    const el = ref.current!, c = el.getContext("2d")!;
    let w = 0, h = 0, tall = false, raf = 0, last = performance.now();
    const size = new ResizeObserver(() => {
      const k = Math.min(devicePixelRatio, 2); w = el.clientWidth; h = el.clientHeight; el.width = w * k; el.height = h * k; c.setTransform(k, 0, 0, k, 0, 0);
      tall = getComputedStyle(el).getPropertyValue("--tall").trim() === "1";
    });
    size.observe(el);
    if (!run) { c.clearRect(0, 0, w, h); sparks.current = []; return () => size.disconnect(); }
    const pop = (x: number, y: number, colour: string) => { for (let i = 0; i < 9; i++) { const a = Math.random() * 6.28, v = 18 + Math.random() * 46; sparks.current.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.8, c: colour, r: 1 + Math.random() * 1.3 }); } };
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      c.clearRect(0, 0, w, h);
      const { applied, selected } = model.current;
      const blocks = (id: NodeId) => id !== "data" && applied.has(id);
      const won = allRoutes.every((r) => r.some(blocks));
      if (now >= startAt.current) for (const p of packets.current) {
        if (p.wait > 0) { p.wait -= dt; continue; }
        const closed = p.route.some(blocks), a = p.route[p.seg], b = p.route[p.seg + 1];
        const colour = closed ? "161,170,190" : selected && p.route.includes(selected) ? "96,165,250" : "248,90,90";
        const at = (t: number) => { const [x, y] = pointOn(a, b, t, tall); return [(x / 100) * w, (y / 100) * h]; };
        if (won && p.seg === 0 && p.t === 0) continue;
        p.t += dt / SEG;
        const gone = p.route.slice(0, p.seg + 1).some(blocks); // its route was closed behind it
        if (gone || (blocks(b) && p.t >= STOP)) { const [x, y] = at(Math.min(p.t, 1)); pop(x, y, gone ? "248,113,113" : "74,222,128"); p.seg = 0; p.t = 0; p.wait = 2.4 + Math.random() * 1.6; continue; }
        if (p.t >= 1) { onArrive(b); if (b === "data") { p.seg = 0; p.t = 0; p.wait = 0.8; continue; } p.seg++; p.t -= 1; continue; }
        for (let k = 11; k >= 0; k--) { const t = p.t - k * 0.02; if (t < 0) continue; const [x, y] = at(t); c.fillStyle = `rgba(${colour},${(closed ? 0.5 : 0.9) * (1 - k / 12) ** 1.6})`; c.beginPath(); c.arc(x, y, 3.3 - k * 0.2, 0, 7); c.fill(); }
        const [x, y] = at(p.t); c.fillStyle = `rgba(${colour},.17)`; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill();
      }
      sparks.current = sparks.current.filter((s) => (s.life -= dt * 1.25) > 0);
      for (const s of sparks.current) { s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.965; s.vy *= 0.965; c.fillStyle = `rgba(${s.c},${Math.min(1, s.life)})`; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill(); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); size.disconnect(); };
  }, [run, model, onArrive]);
  return <canvas ref={ref} aria-hidden className="lab-canvas" />;
}
