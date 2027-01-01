"use client";
import { AppWindow, ArrowRight, Check, CircleSlash, Cloud, Database, Eye, Fingerprint, Globe, KeyRound, Lightbulb, type LucideIcon, Pause, Play, RotateCcw, ShieldCheck, Smartphone, TriangleAlert, Webhook, Workflow, X } from "lucide-react";
import { AnimatePresence, LazyMotion, animate, domAnimation, m, stagger, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { LabCanvas, type LabFx, type LabModel } from "@/components/lab-canvas";
import { MotionToggle, usePaused } from "@/components/motion-toggle";
import { allRoutes, bestNext, edges, edgeState, ids, info, nodeState, nodes, pointOn, summary, type Applied, type NodeId, type NodeState } from "@/lib/routes";

const SPRING = { type: "spring", stiffness: 220, damping: 16, mass: 0.8 } as const;
const icons: Record<NodeId, LucideIcon> = { net: Globe, web: AppWindow, mob: Smartphone, ci: Workflow, api: Webhook, sec: KeyRound, id: Fingerprint, cloud: Cloud, data: Database };
const states: Record<NodeState, { text: string; Icon: LucideIcon }> = { source: { text: "Untrusted", Icon: Eye }, risk: { text: "At risk", Icon: TriangleAlert }, safe: { text: "Protected", Icon: ShieldCheck }, cut: { text: "Cut off", Icon: CircleSlash } };
const levels = { exposed: "Exposed", better: "Improving", strong: "Strengthened", done: "Challenge complete" };
const W = 900, H = 640, TW = 360, TH = 780; // drawing size for wide and tall layouts; globals.css uses the same ratios
const none: Applied = new Set();
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

type Line = { id: number; text: string; tone: "info" | "good" | "warn" };
const opening: Line[] = [{ id: 1, text: "Security simulation initialised", tone: "info" }, { id: 2, text: "Five illustrative routes identified", tone: "warn" }];

/** The recruiter's demo: [seconds, action, component]. Scores go 40, 80, 100. */
const demoSteps: [number, "select" | "apply", NodeId][] = [[0.6, "select", "id"], [3, "apply", "id"], [5.6, "select", "api"], [8, "apply", "api"], [10.6, "select", "ci"], [13, "apply", "ci"]];
const DEMO = 16.5;

const curve = (a: NodeId, b: NodeId, tall: boolean) => {
  const [w, h] = tall ? [TW, TH] : [W, H], k = tall ? "tall" : "wide";
  const x1 = (nodes[a][k][0] * w) / 100, y1 = (nodes[a][k][1] * h) / 100, x2 = (nodes[b][k][0] * w) / 100, y2 = (nodes[b][k][1] * h) / 100;
  return tall ? `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}` : `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
};
/** Where the direction arrow sits, and which way it points. */
const arrow = (a: NodeId, b: NodeId, tall: boolean) => {
  const [w, h] = tall ? [TW, TH] : [W, H], [x1, y1] = pointOn(a, b, 0.47, tall), [x2, y2] = pointOn(a, b, 0.53, tall);
  return `translate(${(((x1 + x2) / 2) * w) / 100} ${(((y1 + y2) / 2) * h) / 100}) rotate(${((Math.atan2((y2 - y1) * h, (x2 - x1) * w) * 180) / Math.PI).toFixed(1)})`;
};

export function SecurityLab() {
  const calm = useReducedMotion(), paused = usePaused();
  const [applied, setApplied] = useState<Applied>(none);
  const [selected, setSelected] = useState<NodeId | null>(null);
  const [started, setStarted] = useState(false);
  const [feed, setFeed] = useState(opening);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [hint, setHint] = useState<NodeId | null>(null);
  const [won, setWon] = useState(false); // the completion card is showing
  const [demo, setDemo] = useState<null | "play" | "pause" | "end">(null);
  const [live, setLive] = useState(false);

  const root = useRef<HTMLElement>(null), sim = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null), bar = useRef<HTMLSpanElement>(null), card = useRef<HTMLHeadingElement>(null);
  const fx = useRef<LabFx>(null), model = useRef<LabModel>({ applied: none, selected: null }), lineId = useRef(2), clock = useRef(0), ringAt = useRef<Partial<Record<NodeId, number>>>({});
  const now = summary(applied), complete = now.score === 100;
  const el = (id: NodeId, part = "") => box.current!.querySelector<HTMLElement>(`[data-n="${id}"] ${part}`.trim())!;
  const quiet = () => calm || document.documentElement.hasAttribute("data-paused");

  const log = (...lines: [string, Line["tone"]][]) => setFeed((f) => [...f, ...lines.map(([text, tone]) => ({ id: ++lineId.current, text, tone }))].slice(-12));
  const put = (next: Applied) => { model.current = { ...model.current, applied: next }; setApplied(next); };
  const pick = (id: NodeId | null) => { model.current = { ...model.current, selected: id }; setSelected(id); setHint(null); };
  const clear = () => { put(none); pick(null); setWon(false); setToast(null); };
  const show = () => sim.current!.scrollIntoView({ block: "nearest", behavior: calm ? "instant" : "smooth" });

  /** Applies or removes a control, then lets every readout follow from the new state. */
  const protect = (id: NodeId, on: boolean) => {
    const before = summary(model.current.applied), next = new Set(model.current.applied);
    if (on) next.add(id); else next.delete(id);
    const after = summary(next), shut = after.closed - before.closed, { label, control } = info(id);
    put(next); pick(null);
    if (!on) setWon(false);
    log([on ? `${label} protected: ${control!.toLowerCase()}` : `${label} protection removed`, on ? "good" : "warn"],
      shut ? [`${plural(Math.abs(shut), "route")} ${shut > 0 ? "closed" : "reopened"}. Score ${before.score} to ${after.score}`, shut > 0 ? "info" : "warn"] : [id === "data" && on ? "Damage limited, but no route closed. Score unchanged" : `No change to the routes. Score stays at ${after.score}`, "info"]);
    if (after.score === 100 && before.score < 100) log(["All simulated routes protected", "good"]);
    if (on) setToast({ id: Date.now(), text: shut ? `${label} protected. ${plural(shut, "route")} closed.` : `${label} protected.` });
    if (quiet()) return;
    animate(el(id), { scale: on ? [1, 0.9, 1.1, 0.98, 1] : [1, 0.94, 1] }, { duration: on ? 0.75 : 0.35, times: on ? [0, 0.18, 0.5, 0.78, 1] : undefined, ease: "easeOut" });
    if (!on) return;
    el(id, "[data-wave]").animate({ transform: ["scale(.9)", "scale(1.9)"], opacity: [0.95, 0] }, { duration: 600, delay: 190, easing: "cubic-bezier(.15,.7,.3,1)" });
    el(id, "[data-shield]").animate({ transform: ["scale(.3)", "scale(1.22)", "scale(1)", "scale(1.12)"], opacity: [0, 1, 1, 0] }, { duration: 1150, easing: "cubic-bezier(.2,.9,.3,1)" });
    const [x, y] = place(id); fx.current!.burst(x, y, ["74,222,128", "56,189,248"], 16, 130);
  };
  const isTall = () => getComputedStyle(box.current!).getPropertyValue("--tall").trim() === "1";
  const place = (id: NodeId) => nodes[id][isTall() ? "tall" : "wide"];

  /** Anything the visitor does takes over from the demo and keeps what it has done so far. */
  const takeOver = () => { if (demo && demo !== "end") log(["Demo stopped. You have control", "info"]); if (demo) setDemo(null); };
  const tap = (id: NodeId) => { takeOver(); pick(selected === id ? null : id); if (selected !== id) requestAnimationFrame(() => panel.current?.focus({ preventScroll: true })); };
  const close = () => { const id = selected; pick(null); if (id) el(id, "button").focus({ preventScroll: true }); };
  const act = (id: NodeId) => { takeOver(); protect(id, !applied.has(id)); el(id, "button").focus({ preventScroll: true }); };
  const start = () => { setDemo(null); clear(); setStarted(true); setFeed(opening); log(["Challenge started: close all five routes", "info"]); show(); };
  const reset = () => { setDemo(null); clear(); setStarted(false); setFeed(opening); log(["Simulation reset", "info"]); };
  const help = () => { takeOver(); const id = bestNext(applied); if (!id) return; pick(null); setHint(id); log([`Hint: ${info(id).label} sits on ${plural(now.open.filter((r) => r.includes(id)).length, "open route")}`, "info"]); show(); };
  const watch = () => { clear(); setStarted(false); setFeed(opening); log(["Demo started", "info"]); clock.current = 0; setDemo("play"); show(); };
  const leave = () => { setDemo(null); reset(); };

  // Demo clock. It stops while paused or off screen.
  const step = useRef<(kind: "select" | "apply", id: NodeId) => void>(() => {});
  useEffect(() => { step.current = (kind, id) => (kind === "select" ? pick(id) : protect(id, true)); });
  useEffect(() => {
    if (demo !== "play" || !live) return;
    let last = performance.now();
    const t = setInterval(() => {
      const t1 = performance.now(), from = clock.current, to = from + (t1 - last) / 1000; last = t1; clock.current = to;
      for (const [at, kind, id] of demoSteps) if (at > from && at <= to) step.current(kind, id);
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(to / DEMO, 1)})`;
      if (to >= DEMO) setDemo("end");
    }, 50);
    return () => clearInterval(t);
  }, [demo, live]);

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2600); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { if (!hint) return; const t = setTimeout(() => setHint(null), 5000); return () => clearTimeout(t); }, [hint]);

  // Completion: let the last protection land, then celebrate.
  useEffect(() => {
    if (!complete) return;
    const still = calm || document.documentElement.hasAttribute("data-paused");
    const t = setTimeout(() => {
      setWon(true);
      if (!still) for (const [x, y, d] of [[50, 42, 0], [22, 30, 260], [78, 34, 430]]) setTimeout(() => fx.current?.burst(x, y, ["74,222,128", "56,189,248", "59,130,246"], 42, 290), d);
    }, still ? 0 : 1200);
    return () => clearTimeout(t);
  }, [complete, calm]);
  useEffect(() => {
    if (!won) return;
    if (box.current!.contains(document.activeElement)) card.current?.focus({ preventScroll: true });
    card.current?.parentElement!.scrollIntoView({ block: "nearest", behavior: calm ? "instant" : "smooth" });
  }, [won, calm]);

  // Score and counters always finish on the real value.
  const shown = useRef(0), digits = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const from = shown.current, to = now.score; shown.current = to;
    if (from === to || calm) { digits.current!.textContent = String(to); return; }
    const a = animate(from, to, { duration: 0.9, ease: "easeOut", onUpdate: (v) => { digits.current!.textContent = String(Math.round(v)); }, onComplete: () => { digits.current!.textContent = String(to); } });
    return () => { a.stop(); digits.current && (digits.current.textContent = String(to)); };
  }, [now.score, calm]);

  // Entrance, once. Everything can be used while it plays.
  useEffect(() => {
    const r = root.current!;
    const seen = new IntersectionObserver((es) => setLive(es.at(-1)!.isIntersecting)); seen.observe(r);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-paused") || r.getBoundingClientRect().bottom < 0) return () => seen.disconnect();
    const $ = (q: string) => [...r.querySelectorAll<HTMLElement>(q)];
    r.toggleAttribute("data-wait", true);
    const enter = new IntersectionObserver((es) => { const e = es.at(-1)!;
      if (!e.isIntersecting) return;
      enter.disconnect(); r.removeAttribute("data-wait"); fx.current!.from(1800);
      animate($("[data-grid]"), { opacity: [0, 1] }, { duration: 1 });
      animate($("[data-word]"), { opacity: [0, 1], y: [34, 0] }, { ...SPRING, delay: stagger(0.07, { startDelay: 0.3 }) });
      animate($("[data-n]"), { opacity: [0, 1], scale: [0.5, 1] }, { ...SPRING, delay: stagger(0.12, { startDelay: 0.6 }) });
      $("[data-draw]").forEach((n, i) => n.animate({ strokeDashoffset: [1, 0], opacity: [1, 1] }, { duration: 620, delay: 1200 + (i % edges.length) * 45, fill: "backwards", easing: "ease-out" }));
      $("[data-flow]").forEach((n) => n.animate({ opacity: [0, 1] }, { duration: 500, delay: 1900, fill: "backwards" }));
      animate($("[data-dash]"), { opacity: [0, 1], y: [18, 0] }, { duration: 0.6, delay: 2.2, ease: "easeOut" });
      $("[data-start]").forEach((n) => n.animate({ boxShadow: ["0 0 0 0 rgb(59 130 246 / .6)", "0 0 0 16px rgb(59 130 246 / 0)"] }, { duration: 1100, iterations: 3, delay: 2500, easing: "ease-out" }));
    }, { rootMargin: "0px 0px -22% 0px" });
    enter.observe(r);
    return () => { seen.disconnect(); enter.disconnect(); r.removeAttribute("data-wait"); };
  }, []);

  const arrive = useCallback((id: NodeId) => {
    const t = performance.now();
    if (t - (ringAt.current[id] ?? 0) < 900) return;
    ringAt.current[id] = t;
    const n = box.current?.querySelector(`[data-n="${id}"]`);
    n?.querySelector("[data-ring]")?.animate({ transform: ["scale(1)", "scale(1.24)"], opacity: [0.75, 0] }, { duration: 620, easing: "ease-out" });
    n?.querySelector("[data-icon]")?.animate({ transform: ["none", "scale(1.14) translateY(-3px)", "scale(.97)", "none"] }, { duration: 420, easing: "ease-out" });
  }, []);
  const light = (e: React.PointerEvent<HTMLDivElement>) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--lx", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--ly", `${e.clientY - r.top}px`); };

  const words = (t: string, cls = "") => t.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span data-word className={`inline-block ${cls}`} style={{ "--i": i } as React.CSSProperties}>{w}</span></span>);
  const drawing = (tall: boolean) => (
    <svg viewBox={tall ? `0 0 ${TW} ${TH}` : `0 0 ${W} ${H}`} className={`lab-lines ${tall ? "is-tall" : "is-wide"}`} aria-hidden>
      {edges.map(([a, b]) => <g key={a + b} data-edge={edgeState([a, b], now.open, selected)}>
        <path d={curve(a, b, tall)} pathLength={1} className="base" data-draw /><path d={curve(a, b, tall)} className="flow" data-flow /><path d="M-5-5.5 4 0-5 5.5" transform={arrow(a, b, tall)} className="tip" data-flow />
      </g>)}
    </svg>
  );
  const sel = selected && info(selected), SelIcon = selected ? icons[selected] : Globe, on = !!selected && applied.has(selected);
  const selOpen = selected ? now.open.filter((r) => r.includes(selected)).length : 0;
  const status = selected && nodeState(selected, applied, now.open);

  return (
    <LazyMotion features={domAnimation} strict>
      <section ref={root} aria-labelledby="try" className="lab" data-live={live || undefined} data-level={now.level}>
        <div className="lab-dots" data-grid aria-hidden />
        <div className="lab-wrap">
          <div className="lab-intro">
            <p className="lab-eyebrow"><i aria-hidden />Interactive security lab</p>
            <h2 id="try" className="lab-title"><span className="block">{words("Think like an attacker.")} </span><span className="block">{words("Defend like an architect.", "lab-blue")}</span></h2>
            <p className="lab-lead">A single weakness can expose an entire system. Explore this interactive security architecture, strengthen its components, and see how your decisions protect critical data.</p>
            <div className="lab-cta">
              {started && !complete
                ? <button type="button" className="btn btn-hi" onClick={help}><Lightbulb size={18} aria-hidden />Give me a hint</button>
                : <button type="button" className="btn btn-hi" data-start onClick={start}><Play size={17} fill="currentColor" aria-hidden />Start security challenge</button>}
              <button type="button" className="btn" onClick={reset}><RotateCcw size={17} aria-hidden />Reset simulation</button>
              <button type="button" className="btn" onClick={watch}><Eye size={18} aria-hidden />Watch demo</button>
            </div>
          </div>

          <div className="lab-dash" data-dash>
            <div className="lab-ring">
              <svg viewBox="0 0 120 120" aria-hidden><circle cx="60" cy="60" r="52" /><circle cx="60" cy="60" r="52" pathLength={100} className="val" style={{ strokeDashoffset: 100 - now.score, opacity: now.score ? 1 : 0 }} /></svg>
              <p><span className="sr-only">Simulation score: {now.score} out of 100, {levels[now.level]}</span><span aria-hidden><span ref={digits} className="lab-score">0</span><small>/100</small></span></p>
            </div>
            <div className="min-w-0">
              <h3 className="font-medium">Simulation score</h3>
              <p className="lab-level" aria-hidden>{now.level === "done" ? <ShieldCheck size={16} /> : now.level === "exposed" ? <TriangleAlert size={16} /> : <ArrowRight size={16} className="-rotate-45" />}{levels[now.level]}</p>
              <dl>{([["Open routes", now.open.length], ["Protected routes", now.closed], ["Controls applied", now.controls]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd key={v} className="lab-tick">{v}</dd></div>)}</dl>
            </div>
          </div>

          <div ref={sim} className="lab-sim" onPointerMove={light}>
            <div className="lab-glow" aria-hidden />
            <div className="lab-bar">
              {demo ? (
                <div className="lab-demo" role="group" aria-label="Demo controls">
                  <span className="lab-track" aria-hidden><span ref={bar} style={{ transform: `scaleX(${Math.min(clock.current / DEMO, 1)})` }} /></span>
                  {demo !== "end" && <button type="button" onClick={() => setDemo(demo === "play" ? "pause" : "play")}>{demo === "play" ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}{demo === "play" ? "Pause" : "Resume"}</button>}
                  <button type="button" onClick={watch}><RotateCcw size={16} aria-hidden />Replay</button>
                  <button type="button" onClick={leave}><X size={17} aria-hidden />Exit demo</button>
                </div>
              ) : <h3 className="font-medium">{complete ? "Every route is closed" : "Close every route to the data"}</h3>}
              <p className="lab-pill"><i aria-hidden />{complete ? "Protected" : `${plural(now.open.length, "route")} exposed`}</p>
              <MotionToggle />
            </div>
            <div className="lab-box-wrap"><div ref={box} className="lab-box">
              {drawing(false)}{drawing(true)}
              <LabCanvas model={model} run={live && !paused && !calm} onArrive={arrive} fx={fx} />
              {ids.map((id) => {
                const n = nodes[id], st = nodeState(id, applied, now.open), Icon = icons[id], { text, Icon: StateIcon } = states[st], count = now.open.filter((r) => r.includes(id)).length;
                const note = id === "net" ? "Where attacks begin" : count ? `On ${plural(count, "open route")}` : "No open route passes here";
                return (
                  <div key={id} className="lab-node" data-n={id} data-state={st} data-selected={selected === id || undefined} data-hint={hint === id || undefined} style={{ "--x": `${n.wide[0]}%`, "--y": `${n.wide[1]}%`, "--tx": `${n.tall[0]}%`, "--ty": `${n.tall[1]}%` } as React.CSSProperties}>
                    <i className="lab-pulse" data-ring aria-hidden /><i className="lab-wave" data-wave aria-hidden />
                    <svg viewBox="0 0 100 112" className="lab-shield" data-shield aria-hidden><path d="M50 4 94 20v36c0 26-18 42-44 52C24 98 6 82 6 56V20Z" /></svg>
                    <m.button type="button" whileHover={calm ? undefined : { scale: 1.05 }} whileTap={calm ? undefined : { scale: 0.95 }} transition={SPRING} onClick={() => tap(id)} aria-expanded={selected === id} aria-label={`${n.label}. ${text}. ${note}.`}>
                      <span className="lab-icon" data-icon aria-hidden><Icon size={23} strokeWidth={1.7} /></span>
                      <span className="lab-name">{n.label}</span>
                      <span className="lab-state"><StateIcon size={13} aria-hidden />{text}</span>
                      {applied.has(id) && <span className="lab-check" aria-hidden><Check size={13} strokeWidth={3.2} /></span>}
                    </m.button>
                    <span className="lab-tip" aria-hidden>{note}</span>
                  </div>
                );
              })}
              <AnimatePresence>
                {selected && sel && (
                  <m.div key={selected} ref={panel} id="lab-info" className="lab-info" role="region" aria-labelledby="lab-info-title" tabIndex={-1} data-side={nodes[selected].wide[0] < 50 ? "right" : "left"} style={{ "--x": `${nodes[selected].wide[0]}%`, "--y": `${nodes[selected].wide[1]}%` } as React.CSSProperties}
                    initial={calm ? false : { opacity: 0, y: 18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, transition: { duration: calm ? 0 : 0.14 } }} transition={SPRING} onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
                    <div className="flex items-start gap-3">
                      <span className="lab-icon" data-tone={status} aria-hidden><SelIcon size={21} strokeWidth={1.7} /></span>
                      <div className="min-w-0 flex-1"><h4 id="lab-info-title" className="font-semibold leading-tight">{sel.label}</h4><p className="text-sm text-[var(--mut)]">{selected === "net" ? "Where attacks begin" : selOpen ? `On ${plural(selOpen, "open route")}` : "No open route passes here"}</p></div>
                      <button type="button" className="lab-x" aria-label="Close panel" onClick={() => { takeOver(); close(); }}><X size={18} aria-hidden /></button>
                    </div>
                    <p>{sel.purpose}</p>
                    {sel.control && <div className="lab-control"><p className="font-medium text-white">{sel.control}</p><ul>{sel.points!.map((p) => <li key={p}><Check size={14} aria-hidden />{p}</li>)}</ul><p className="text-[var(--mut)]">{sel.why}</p></div>}
                    {sel.control && <button type="button" className={`btn w-full ${on ? "" : "btn-hi"}`} onClick={() => act(selected)}>{on ? <><RotateCcw size={16} aria-hidden />Remove protection</> : <><ShieldCheck size={18} aria-hidden />Apply protection</>}</button>}
                  </m.div>
                )}
              </AnimatePresence>
              <AnimatePresence>{toast && !won && <m.p key={toast.id} className="lab-toast" aria-hidden initial={calm ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={SPRING}><ShieldCheck size={17} />{toast.text}</m.p>}</AnimatePresence>
              <AnimatePresence>
                {won && (
                  <m.div className="lab-won" initial={calm ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: calm ? 0 : 0.2 } }}>
                    <m.div className="lab-won-card" initial={calm ? false : { scale: 0.86, y: 26 }} animate={{ scale: 1, y: 0 }} transition={SPRING}>
                      <button type="button" className="lab-x" aria-label="Close and look at the diagram" onClick={() => { setWon(false); el("data", "button").focus({ preventScroll: true }); }}><X size={18} aria-hidden /></button>
                      <svg viewBox="0 0 100 112" className="lab-trophy" aria-hidden><path d="M50 4 94 20v36c0 26-18 42-44 52C24 98 6 82 6 56V20Z" className="body" pathLength={1} /><path d="m31 55 13 14 26-29" className="mark" pathLength={1} /></svg>
                      <h3 ref={card} tabIndex={-1}>Challenge complete.<br />Every simulated route is protected.</h3>
                      <p className="lab-used">{plural(now.controls, "control")} applied.{now.controls > 2 ? " It can be done with two." : " That is the fewest possible."}</p>
                      <p>Good security architecture is about understanding how systems connect and choosing controls that reduce risk across them.</p>
                      <div className="lab-won-cta"><button type="button" className="btn" onClick={start}><RotateCcw size={17} aria-hidden />Play again</button><a href="#experience" className="btn btn-hi">Explore my security experience<ArrowRight size={18} aria-hidden /></a></div>
                    </m.div>
                  </m.div>
                )}
              </AnimatePresence>
            </div></div>
            <ul className="lab-legend" aria-label="What the colours mean">
              {([["open", "Exposed route", TriangleAlert], ["active", "Selected", Eye], ["done", "Protected", ShieldCheck], ["risk", "Needs attention", TriangleAlert], ["idle", "Inactive connection", CircleSlash]] as const).map(([k, t, Icon]) => <li key={k} data-k={k}>{k === "risk" ? <Icon size={15} aria-hidden /> : <><i aria-hidden /><Icon size={15} aria-hidden /></>}{t}</li>)}
            </ul>
            <div className="lab-foot">
              <details className="lab-text"><summary>Read the diagram as text</summary><ol>{allRoutes.map((r) => <li key={r.join()}>{r.map((id) => nodes[id].label).join(", then ")}: <b>{now.open.some((o) => o.join() === r.join()) ? "open" : "closed"}</b></li>)}</ol></details>
              <p className="lab-note">A fictional system for illustration. It runs only in your browser and tests nothing real.</p>
            </div>
          </div>

          <div className="lab-side" data-dash>
            <div>
              <h3 className="font-medium">How it works</h3>
              <ol className="lab-steps"><li>Select a component on a red route.</li><li>Read what it does, then apply its protection.</li><li>Close all five routes. Can you do it with two controls?</li></ol>
            </div>
            <div className="lab-feedbox">
              <h3 className="font-medium">Activity</h3>
              <div className="lab-feed" role="log" aria-label="Simulation activity"><ul>{feed.map((f) => <li key={f.id} data-tone={f.tone}><i aria-hidden />{f.text}</li>)}</ul></div>
            </div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}
