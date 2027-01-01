"use client";
import Image from "next/image";
import { LazyMotion, animate, domAnimation, m, stagger, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { Building2, ChevronLeft, ChevronRight, Download, HeartPulse, List, Network, Pause, Play, RotateCcw, ScanLine, Smartphone } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { careerArt } from "@/components/career-art";
import { CareerBackdrop } from "@/components/career-backdrop";
import { DevScene } from "@/components/dev-scene";
import { MotionToggle } from "@/components/motion-toggle";
import { Stat, countUp } from "@/components/motion";
import type { Role } from "@/content/portfolio";
import { duration, flight, period, type Point } from "@/lib/career";

const SPRING = { type: "spring", stiffness: 220, damping: 15, mass: 0.9 } as const;
const HOP = 780, HEIGHT = 64, DWELL = 5500; // ms, px, ms on each role in the guided journey
const cardIcon = { android: Smartphone, scan: ScanLine, nodes: Network, health: HeartPulse, command: Building2 };
const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
const sleepless = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-paused");

type Mode = "idle" | "tour" | "held" | "done";
type Job = { t: number; ms: number; fn?: (k: number) => void; done: (finished: boolean) => void };

function Logo({ role }: { role: Role }) {
  return role.logo
    ? <span className="logo"><Image src={role.logo.src} width={role.logo.width} height={role.logo.height} alt="" /></span>
    : <span className="logo text-[17px] font-semibold tracking-tight text-[#1b2230]">{role.short}</span>;
}

/** The card button: lifts, tilts towards the pointer and springs back. */
function Card({ role, active, onSelect, onKey, id }: { role: Role; active: boolean; onSelect: () => void; onKey: (e: React.KeyboardEvent) => void; id: string }) {
  const calm = useReducedMotion();
  const rx = useSpring(useMotionValue(0), SPRING), ry = useSpring(useMotionValue(0), SPRING);
  const Icon = cardIcon[role.art];
  return (
    <m.button type="button" data-card aria-expanded={active} aria-controls={id} onClick={onSelect} onKeyDown={onKey} className="j-card"
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} transition={SPRING}
      whileHover={calm ? undefined : { y: -10, scale: 1.03 }} whileTap={calm ? undefined : { scale: 0.98 }}
      onPointerMove={(e) => {
        if (calm || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 10); rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}>
      <span className="flex w-full items-start justify-between gap-3"><span data-logo className="j-logo"><Logo role={role} /></span><Icon size={22} aria-hidden className="j-icon" /></span>
      <span className="mt-4 block text-[15px] text-[var(--mut)]">{role.company}</span>
      <span className="block text-[17px] font-semibold leading-snug">{role.title}</span>
      <span className="mt-2 block text-[15px] text-[var(--mut)] xl:min-h-0">{period(role.start, role.end)}</span>
      <span className="j-high">{role.highlight}</span>
      {!role.end && <span className="j-now"><i aria-hidden />Currently working</span>}
    </m.button>
  );
}

function Details({ role, icons, now, active }: { role: Role; active: boolean; icons: Record<string, string>; now: string }) {
  let n = 0;
  const step = () => ({ "--n": n++ }) as React.CSSProperties;
  const list = (title: string, items: string[]) => (
    <div><h4 className="j-h4 in" style={step()}>{title}</h4><ul className="j-list">{items.map((t) => <li key={t} className="in" style={step()}>{t}</li>)}</ul></div>
  );
  return (
    <div className="j-panel">
      <div className="j-left">
        <div className="j-id">
          <span className="in j-logo inline-block" style={step()}><Logo role={role} /></span>
          <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-tight">{role.title}</h3>
          <p className="mt-1 text-lg">{role.company}</p>
        </div>
        <dl className="j-meta">
          <div><dt>Dates</dt><dd>{period(role.start, role.end)}</dd></div>
          <div><dt>Duration</dt><dd>{duration(role.start, role.end ?? now)}</dd></div>
          <div><dt>{role.location ? "Location" : "Sector"}</dt><dd>{role.location ?? role.sector}</dd></div>
        </dl>
        {role.art === "android" ? <DevScene active={active} /> : careerArt[role.art]}
      </div>
      <div className="grid content-start gap-6">
        <p className="in j-lead" style={step()}>{role.highlight}</p>
        {role.metrics && <dl className="flex flex-wrap gap-x-9 gap-y-3">{role.metrics.map((x) => <div key={x.label} className="in flex flex-col-reverse" style={step()}><dt className="text-[15px] text-[var(--mut)]">{x.label}</dt><dd className="text-4xl font-semibold tracking-tighter"><span data-count={x.value} className="inline-block origin-left tabular-nums">{x.value}</span></dd></div>)}</dl>}
        <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
          {list("Key responsibilities", role.responsibilities)}
          {list("Major achievements", role.achievements)}
          {list("Impact", [role.impact])}
          {list("Leadership and ownership", role.leadership)}
        </div>
        <ul aria-label="Technologies and tools" className="in flex flex-wrap gap-2" style={step()}>
          {role.tools.map((t) => <li key={t.name} className="tag">{t.icon && icons[t.icon] && <svg viewBox="0 0 24 24" aria-hidden><path d={icons[t.icon]} /></svg>}{t.name}</li>)}
        </ul>
      </div>
    </div>
  );
}

export function Career({ roles, icons, stats, now, resume }: { roles: Role[]; icons: Record<string, string>; stats: { value: string; label: string }[]; now: string; resume: string }) {
  const list = [...roles].reverse(), last = list.length - 1;
  const [lit, setLitState] = useState(last); // the milestone the ball is on
  const [shown, setShown] = useState(last); // the role in the panel
  const [mode, setMode] = useState<Mode>("idle");
  const [all, setAll] = useState(false);
  const [said, setSaid] = useState("");

  const root = useRef<HTMLDivElement>(null), track = useRef<HTMLOListElement>(null), heading = useRef<HTMLHeadingElement>(null);
  const ball = useRef<HTMLSpanElement>(null), trail = useRef<HTMLSpanElement>(null), bars = useRef<HTMLSpanElement>(null);
  const at = useRef<Point>({ x: 0, y: 0 }), litRef = useRef(last), past = useRef<Point[]>([]);
  const job = useRef<Job | null>(null), raf = useRef(0), clock = useRef(0), live = useRef(false), held = useRef(false), introDone = useRef(false);
  const anchor = useRef<{ el: HTMLElement; top: number } | null>(null);

  const stop = (i: number) => track.current!.children[i] as HTMLElement;
  const narrow = () => matchMedia("(max-width: 1023px)").matches;

  /* One clock drives every sequence. It only runs while the section is on screen and the journey is not paused. */
  const tick = useCallback((t: number) => {
    raf.current = 0;
    const j = job.current;
    if (!j || !live.current || held.current) return;
    j.t += Math.min(t - clock.current, 50); clock.current = t;
    const k = Math.min(j.t / j.ms, 1);
    j.fn?.(k);
    if (k === 1) { job.current = null; j.done(true); }
    if (job.current && !raf.current) raf.current = requestAnimationFrame(tick);
  }, []);
  const kick = useCallback(() => { if (!raf.current && job.current) { clock.current = performance.now(); raf.current = requestAnimationFrame(tick); } }, [tick]);
  const cancel = useCallback(() => { const j = job.current; job.current = null; j?.done(false); }, []);
  const run = (ms: number, fn?: (k: number) => void) => { cancel(); return new Promise<boolean>((done) => { job.current = { t: 0, ms, fn, done }; kick(); }); };

  const centre = (i: number): Point => {
    const a = track.current!.getBoundingClientRect(), b = stop(i).querySelector("[data-dot]")!.getBoundingClientRect();
    return { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2 };
  };
  const place = (p: Point, vx = 0, vy = 0) => {
    at.current = p;
    ball.current!.style.transform = `translate(${p.x}px,${p.y}px)`;
    const speed = Math.min(Math.hypot(vx, vy) / 16, 1);
    (ball.current!.firstElementChild as HTMLElement).style.transform = speed > 0.05 ? `rotate(${Math.atan2(vy, vx)}rad) scale(${1 + speed * 0.28},${1 - speed * 0.2})` : "";
    past.current.unshift(p); past.current.length = Math.min(past.current.length, 19);
    [...trail.current!.children].forEach((g, i) => { const q = past.current[(i + 1) * 2]; (g as HTMLElement).style.cssText = q && speed > 0.05 ? `transform:translate(${q.x}px,${q.y}px) scale(${1 - i * 0.1});opacity:${0.5 - i * 0.055}` : "opacity:0"; });
  };
  const setLit = (i: number) => { litRef.current = i; setLitState(i); };
  const bar = (i: number, k: number) => [...bars.current!.children].forEach((b, n) => { (b.firstElementChild as HTMLElement).style.transform = `scaleX(${n < i ? 1 : n > i ? 0 : k})`; });

  /** Ripple, squash, lit line, card bounce and logo spring. */
  const impact = (i: number) => {
    const li = stop(i), big = i === last ? 1.55 : 1;
    (ball.current!.firstElementChild!.firstElementChild as HTMLElement).animate({ transform: ["scale(1.4,.6)", "translateY(-11px) scale(.92,1.1)", "scale(1.12,.88)", "translateY(-3px)", "none"] }, { duration: 460, easing: "ease-out" });
    li.querySelectorAll("[data-rip]").forEach((r, n) => { if (n < 2 || big > 1) r.animate({ transform: ["scale(.3)", `scale(${(2.6 + n) * big})`], opacity: [0.9, 0] }, { duration: 500 + n * 130 * big, delay: n * 90, easing: "cubic-bezier(.2,.7,.3,1)" }); });
    for (const n of [i - 1, i]) track.current!.children[n]?.querySelector("[data-flash]")?.animate({ opacity: [0, 1, 0] }, { duration: 620, easing: "ease-out" });
    const card = li.querySelector<HTMLElement>("[data-bounce]")!;
    animate(card, { scale: [0.96, 1.04 + (big - 1) * 0.03, 1] }, { duration: 0.5, times: [0, 0.45, 1], ease: "easeOut" });
    animate(card, { y: [-16 * big, 0] }, SPRING);
    animate(li.querySelector("[data-logo]")!, { scale: [0.7, 1], rotate: [-7, 0] }, SPRING);
  };

  const show = (i: number, keep = false) => {
    if (keep && narrow()) { const el = stop(i); anchor.current = { el, top: el.getBoundingClientRect().top }; }
    setShown(i);
  };
  /** Sends the ball to a milestone. Resolves false when something else took over. */
  const hop = async (i: number) => {
    const from = { ...at.current }, tall = narrow();
    if (!sleepless()) {
      const to = centre(i);
      if (Math.hypot(to.x - from.x, to.y - from.y) > 4) {
        let p = from;
        const ok = await run(HOP, (k) => { const q = flight(from, to, k, tall ? 44 : HEIGHT, tall); const v = { x: q.x - p.x, y: q.y - p.y }; p = q; place(q, v.x, v.y); });
        if (!ok) return false;
      }
      past.current = []; place(centre(i)); impact(i);
    } else place(centre(i));
    setLit(i);
    return true;
  };

  /* Visitor picks a role: takes over from whatever is playing. */
  const select = async (i: number) => {
    introDone.current = true; held.current = false; cancel(); setMode("idle"); bar(i, 1);
    if (await hop(i)) { show(i, true); setSaid(`Showing role ${i + 1} of ${list.length}: ${list[i].title}, ${list[i].company}`); }
  };
  const tour = async (start: number) => {
    introDone.current = true; held.current = false; cancel(); setMode("tour"); setSaid("Career journey playing");
    if (start === 0 && litRef.current !== 0 && !sleepless()) { const p = centre(0); place({ x: p.x, y: p.y - 60 }); }
    for (let i = start; i <= last; i++) {
      bar(i, 0);
      if (!(await hop(i))) return;
      show(i);
      if (narrow()) stop(i).scrollIntoView({ block: "start", behavior: sleepless() ? "instant" : "smooth" });
      if (!(await run(DWELL, (k) => bar(i, k)))) return;
    }
    setMode("done"); setSaid("Career journey finished");
  };
  const hold = (on: boolean) => { held.current = on; setMode(on ? "held" : "tour"); if (!on) kick(); };
  const playPause = () => (mode === "tour" ? hold(true) : mode === "held" ? hold(false) : tour(litRef.current === last ? 0 : litRef.current));
  const playAll = () => { setAll(false); requestAnimationFrame(() => requestAnimationFrame(() => tour(0))); };
  const viewAll = () => { introDone.current = true; held.current = false; cancel(); setMode("idle"); setAll(!all); };

  /* The opening: line draws, milestones pop, the ball crosses all five. About six seconds, once. */
  const intro = async () => {
    introDone.current = true;
    if (sleepless()) return;
    animate(heading.current!.querySelectorAll("[data-w]"), { y: [34, 0], scale: [0.92, 1] }, { ...SPRING, delay: stagger(0.07) });
    const cards = [...track.current!.children];
    cards.forEach((li, i) => {
      li.querySelector("[data-draw]")?.animate({ transform: [narrow() ? "scaleY(0)" : "scaleX(0)", "none"] }, { duration: 260, delay: i * 190, fill: "backwards", easing: "ease-out" });
      animate(li.querySelector("[data-dot]")!, { scale: [0, 1] }, { ...SPRING, delay: i * 0.19 });
      animate(li.querySelector("[data-bounce]")!, { y: [26, 0], scale: [0.94, 1] }, { ...SPRING, delay: i * 0.12 });
    });
    setLit(-1);
    const first = centre(0);
    place({ x: first.x, y: first.y - 70 });
    ball.current!.style.opacity = "0";
    if (!(await run(900))) { ball.current!.style.opacity = ""; return; }
    ball.current!.style.opacity = "";
    for (let i = 0; i <= last; i++) {
      if (i === 0) { const a = { ...at.current }, b = centre(0); if (!(await run(380, (k) => place({ x: a.x, y: a.y + (b.y - a.y) * k * k }, 0, 9)))) return; past.current = []; place(b); impact(0); setLit(0); }
      else if (!(await hop(i))) return;
      if (!narrow()) show(i); // on small screens the last role stays open, so nothing jumps
      if (!(await run(i === last ? 300 : 260))) return;
    }
  };
  const actions = useRef({ intro, rest: () => {} });
  useEffect(() => { actions.current = { intro, rest: () => { if (!job.current && !all) place(centre(Math.max(litRef.current, 0))); } }; });

  useEffect(() => {
    const box = root.current!, ol = track.current!;
    actions.current.rest();
    const seen = new IntersectionObserver((es) => { const e = es.at(-1)!; live.current = e.isIntersecting && !document.hidden; box.toggleAttribute("data-live", live.current); if (live.current) kick(); });
    const enter = new IntersectionObserver((es) => { const e = es.at(-1)!; if (e.isIntersecting) { enter.disconnect(); if (!introDone.current) actions.current.intro(); } }, { rootMargin: "0px 0px -18% 0px" });
    const size = new ResizeObserver(() => actions.current.rest());
    const vis = () => { const r = box.getBoundingClientRect(); live.current = !document.hidden && r.bottom > 0 && r.top < innerHeight; if (live.current) kick(); };
    seen.observe(box); enter.observe(ol); size.observe(ol); document.addEventListener("visibilitychange", vis);
    return () => { seen.disconnect(); enter.disconnect(); size.disconnect(); document.removeEventListener("visibilitychange", vis); cancelAnimationFrame(raf.current); cancel(); };
  }, [cancel, kick]);

  /* On small screens, opening one role closes another above it. Keep the tapped card where it was. */
  useIsoLayout(() => {
    const a = anchor.current; anchor.current = null;
    if (a) scrollBy({ top: a.el.getBoundingClientRect().top - a.top, behavior: "instant" });
    actions.current.rest();
  }, [shown, all]);
  useEffect(() => {
    if (!introDone.current || all) return;
    const stops = [...stop(shown).querySelectorAll<HTMLElement>("[data-count]")].map((el) => countUp(el, el.dataset.count!));
    return () => stops.forEach((s) => s());
  }, [shown, all]);
  /* Scrolling by hand on a small screen pauses the journey instead of fighting it. */
  useEffect(() => {
    if (mode !== "tour") return;
    const yieldTo = () => { if (narrow()) { held.current = true; setMode("held"); } };
    addEventListener("wheel", yieldTo, { passive: true }); addEventListener("touchmove", yieldTo, { passive: true });
    return () => { removeEventListener("wheel", yieldTo); removeEventListener("touchmove", yieldTo); };
  }, [mode]);

  const key = (i: number) => (e: React.KeyboardEvent) => {
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: last }[e.key];
    if (to === undefined || to < 0 || to > last) return;
    e.preventDefault(); stop(to).querySelector<HTMLElement>("[data-card]")!.focus({ preventScroll: !narrow() }); select(to);
  };
  const touch = useRef<Point | null>(null);
  const swipe = (e: React.TouchEvent) => {
    const a = touch.current; touch.current = null;
    if (!a || all) return;
    const dx = e.changedTouches[0].clientX - a.x, dy = e.changedTouches[0].clientY - a.y, to = shown + (dx < 0 ? 1 : -1);
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 2 && to >= 0 && to <= last) {
      select(to).then(() => narrow() && stop(to).scrollIntoView({ block: "start", behavior: sleepless() ? "instant" : "smooth" }));
    }
  };
  const words = (text: string, cls: string) => text.split(" ").map((w, i) => <span key={i}><span data-w className={`inline-block ${cls}`}>{w}</span> </span>);
  const ctl = "grid size-11 place-items-center rounded-full border border-[var(--edge)] transition-colors hover:border-[var(--ink)] disabled:opacity-40";
  const playing = mode === "tour";

  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={root} className="journey sec" data-all={all || undefined} data-mode={mode}>
        <CareerBackdrop />
        <div className="wrap relative">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
            <h2 ref={heading} className="j-title"><span className="block">{words("From building Android apps", "")}</span><span className="block">{words("to leading application security.", "j-blue")}</span></h2>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={playAll} className="btn btn-hi"><Play size={17} aria-hidden fill="currentColor" />Play career journey</button>
              <button type="button" onClick={viewAll} aria-pressed={all} className="btn"><List size={18} aria-hidden />{all ? "Back to timeline" : "View all roles"}</button>
            </div>
          </div>

          <dl className="j-stats">{stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd><Stat value={s.value} /></dd></div>)}</dl>

          {all
            ? <div className="mb-8 flex flex-wrap items-center justify-between gap-4"><p className="text-[var(--mut)]">All five roles, newest first.</p><a href={resume} download className="btn btn-hi"><Download size={18} aria-hidden />Download resume</a></div>
            : null}
          <div className="j-controls" role="group" aria-label="Career journey controls" hidden={all}>
            <button type="button" className={ctl} aria-label="Previous role" disabled={lit <= 0} onClick={() => select(Math.max(litRef.current - 1, 0))}><ChevronLeft size={20} aria-hidden /></button>
            <button type="button" className={`${ctl} !border-[var(--hi)]`} aria-label={playing ? "Pause journey" : "Play journey"} onClick={playPause}>{playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}</button>
            <button type="button" className={ctl} aria-label="Next role" disabled={lit >= last} onClick={() => select(Math.min(litRef.current + 1, last))}><ChevronRight size={20} aria-hidden /></button>
            <button type="button" className={ctl} aria-label="Replay journey" onClick={() => tour(0)}><RotateCcw size={17} aria-hidden /></button>
            <span ref={bars} className="j-bars" aria-hidden>{list.map((r) => <span key={r.start}><span style={{ transform: "scaleX(1)" }} /></span>)}</span>
            <span className="text-[15px] tabular-nums text-[var(--mut)]">{Math.max(lit, 0) + 1} of {list.length}</span>
            <span className="max-sm:hidden"><MotionToggle /></span>
          </div>
          <p role="status" className="sr-only">{said}</p>

          <div className="j-stage">
          <ol ref={track} className="j-track" onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }} onTouchEnd={swipe}>
            {(all ? list.map((r, i) => [r, i] as const).reverse() : list.map((r, i) => [r, i] as const)).map(([r, i]) => (
              <li key={r.start} className="j-stop" data-on={shown === i || undefined} data-lit={lit === i || undefined} data-past={i < lit || undefined}>
                <div className="j-cell">
                  <p className="j-date" aria-hidden>{period(r.start, r.end)}</p>
                  <span className="j-node" aria-hidden>
                    {i < last && <span className="j-seg"><span data-draw className="j-base" /><span className="j-fill" /><span data-flash className="j-flash" /></span>}
                    {[0, 1, 2].map((n) => <span key={n} data-rip className="j-rip" />)}
                    <span data-dot className="j-dot" />
                  </span>
                  <div data-bounce className="j-bounce"><Card role={r} active={shown === i} id={`role-${i}`} onSelect={() => select(i)} onKey={key(i)} /></div>
                </div>
                <div id={`role-${i}`} className="j-detail"><Details role={r} icons={icons} now={now} active={all || shown === i} /></div>
              </li>
            ))}
          </ol>
          <div aria-hidden className="j-balls" hidden={all}>
            <span ref={trail}>{Array.from({ length: 8 }, (_, i) => <span key={i} className="j-ghost" style={{ opacity: 0 }} />)}</span>
            <span ref={ball} className="j-ball"><span><span /></span></span>
          </div>
          </div>
        </div>
      </div>
    </LazyMotion>
  );
}
