"use client";
import { AppWindow, Binary, Braces, Cloud, Code, Container, Database, FileCode, GitBranch, GitCommitHorizontal, Globe, KeyRound, Laptop, LockKeyhole, type LucideIcon, Network, Rocket, ScanSearch, SearchCheck, Server, ShieldCheck, Smartphone, UserCheck, Webhook } from "lucide-react";
import { useRef, useState } from "react";
import { type Layer, layers, shift } from "@/content/expertise";

/** Parts standing on each layer: icon, centre and size in percent of the layer. The left and lower edges face the viewer. */
type Part = [icon: LucideIcon, x: number, y: number, w: number, h?: number];
const parts: Record<Layer["id"], { at: Part[]; lines: string }> = {
  client: { at: [[AppWindow, 54, 44, 34, 26], [Smartphone, 17, 80, 15, 23], [Laptop, 50, 83, 27, 19], [Globe, 17, 42, 19], [Smartphone, 84, 82, 13, 20]], lines: "M54 44H17V80M54 44V83H84M54 44V12H88" },
  api: { at: [[Webhook, 54, 44, 30], [KeyRound, 17, 82, 20], [UserCheck, 52, 83, 20], [Braces, 17, 46, 20], [Network, 84, 82, 18]], lines: "M54 44 17 82M54 44 52 83M54 44 17 46M54 44 84 82M54 44 84 14M54 44 20 14" },
  code: { at: [[Code, 54, 42, 32], [FileCode, 17, 82, 20], [SearchCheck, 51, 84, 34, 17], [Binary, 16, 44, 17, 32], [ShieldCheck, 85, 83, 18]], lines: "M10 14H46M10 22H34M70 14H92M70 22H84M54 42V84M54 42H16V82M51 84H85" },
  pipeline: { at: [[GitCommitHorizontal, 16, 18, 19], [ScanSearch, 16, 50, 21], [ShieldCheck, 17, 83, 24], [Container, 52, 83, 21], [Rocket, 84, 83, 19], [GitBranch, 58, 40, 26]], lines: "M16 18V83H84M16 50H58V40M58 40V83M58 40H90V14" },
  cloud: { at: [[Cloud, 56, 42, 36], [Server, 17, 82, 22], [Database, 52, 83, 20], [LockKeyhole, 16, 46, 20], [Server, 84, 82, 20]], lines: "M56 42H16V82M56 42V83H84V82M56 42V12H16M56 42H90" },
};
const beams = [[14, 64], [34, 86], [68, 86]]; // where data passes between layers

export function ExpertiseStack({ selected, current, stage, onPick }: { selected: number; current: number; stage: "rest" | "flat" | "opening"; onPick: (i: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const last = useRef({ x: 0, y: 0 });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [near, setNear] = useState(-1);

  const tilt = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = box.current!.getBoundingClientRect(), s = box.current!.style;
    s.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -7}deg`);
    s.setProperty("--rz", `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`);
  };
  const leave = () => { clearTimeout(timer.current); setNear(-1); ["--rx", "--rz"].forEach((v) => box.current!.style.removeProperty(v)); };
  // Selecting moves the layers, which can slide a different one under a still pointer. Only real movement counts.
  const hover = (i: number) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || stage !== "rest") return;
    const { x, y } = last.current;
    if (Math.hypot(e.clientX - x, e.clientY - y) < 10) return;
    clearTimeout(timer.current);
    setNear(i);
    if (i === current) return;
    timer.current = setTimeout(() => { last.current = { x: e.clientX, y: e.clientY }; onPick(i); }, 130);
  };
  const keys = (e: React.KeyboardEvent, i: number) => {
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: layers.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = (to + layers.length) % layers.length;
    onPick(n);
    box.current!.querySelectorAll<HTMLElement>("[role=tab]")[n].focus();
  };
  const place = (i: number) => ({ "--k": 2 - i, "--dir": shift(i, selected), "--i": i }) as React.CSSProperties;

  return (
    <div ref={box} className="ex-stage" data-stage={stage} data-some={selected >= 0 || undefined} onPointerMove={tilt} onPointerLeave={leave}>
      <div className="ex-floor" aria-hidden />
      <div className="ex-scene" aria-hidden><div className="ex-turn">
        {layers.map((l, i) => (
          <div key={l.id} className="ex-slab" data-layer={l.id} data-on={i === selected || undefined} data-near={i === near || undefined} style={place(i)}>
            <div className="ex-base" onPointerMove={hover(i)} onClick={() => onPick(i)}>
              <svg viewBox="0 0 100 100"><path d={parts[l.id].lines} className="trace" /><path d={parts[l.id].lines} className="pulse" /></svg>
            </div>
            <div className="ex-parts">{parts[l.id].at.map(([Icon, x, y, w, h], j) => <span key={j} data-main={w > 25 && j === 0 || undefined} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h ?? w}%` }}><Icon strokeWidth={1.6} /></span>)}</div>
            {i < layers.length - 1 && beams.map(([x, y], j) => <span key={j} className="ex-beam" data-wide={i === selected || i + 1 === selected || undefined} style={{ left: `${x}%`, top: `${y}%`, "--j": (i * 2 + j * 3) % 7 } as React.CSSProperties}><i /></span>)}
          </div>
        ))}
      </div></div>
      <div role="tablist" aria-label="Security layers, from client to cloud" aria-orientation="vertical" className="ex-labels">
        {layers.map((l, i) => (
          <button key={l.id} type="button" role="tab" id={`ex-tab-${l.id}`} aria-selected={i === current} aria-controls={`ex-panel-${l.id}`} tabIndex={i === current ? 0 : -1} className="ex-label" data-near={i === near || undefined} style={place(i)} onClick={() => onPick(i)} onKeyDown={(e) => keys(e, i)}>
            <small>0{i + 1}</small><span className="long">{l.name}</span><span className="short" aria-hidden>{l.short}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
