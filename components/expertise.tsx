"use client";
import { ArrowLeft, ArrowRight, BadgeCheck, Binary, BookOpen, Boxes, Braces, Brain, Bug, ChartColumn, Check, ChevronDown, Cloud, CloudCog, Code, Container, CreditCard, FileChartColumn, FileCode, Flag, GitBranch, Globe, Grid3x3, HeartPulse, KeyRound, Layers, ListChecks, type LucideIcon, Monitor, Network, PackageOpen, Pause, PencilRuler, Play, Radar, RefreshCw, RotateCcw, Route, Scale, ScanSearch, Search, ShieldCheck, Smartphone, Syringe, Target, TrafficCone, Webhook, Workflow, Wrench, ArrowDownWideNarrow, CalendarClock } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { TechIcon } from "@/components/brand-icon";
import { ExpertiseArt } from "@/components/expertise-art";
import { ExpertiseStack } from "@/components/expertise-stack";
import { MotionToggle } from "@/components/motion-toggle";
import { type Area, type Filter, type Glyph, type Tech, expertise, filters, layers, spans } from "@/content/expertise";
import { countTo } from "@/lib/count";
import { displayFonts } from "@/lib/fonts";
import { useIdleLayout } from "@/lib/idle-layout";

const DWELL = 4600; // ms per layer in the walkthrough
const glyphs: Record<Glyph, LucideIcon> = { target: Target, globe: Globe, api: Webhook, phone: Smartphone, desktop: Monitor, cloud: Cloud, bug: Bug, shield: ShieldCheck, route: Route, blueprint: PencilRuler, code: Code, sort: ArrowDownWideNarrow, list: ListChecks, key: KeyRound, box: Container, layers: Layers, radar: Radar, search: Search, scan: ScanSearch, syringe: Syringe, binary: Binary, unpack: PackageOpen, network: Network, book: BookOpen, badge: BadgeCheck, card: CreditCard, heart: HeartPulse, flag: Flag, grid: Grid3x3, gate: TrafficCone, spark: Brain, chart: ChartColumn, report: FileChartColumn, loop: RefreshCw };
const layerIcon = { client: Smartphone, api: Braces, code: FileCode, pipeline: GitBranch, cloud: CloudCog };
const areaIcon: Record<Area["id"], LucideIcon> = { offensive: Target, appsec: ShieldCheck, devsecops: Workflow, cloud: Cloud, code: FileCode, tools: Wrench, reverse: Binary, frameworks: Scale, automation: RefreshCw };
const metricIcon = [CalendarClock, ShieldCheck, Code, Boxes];
type Icons = Record<string, TechIcon>;
const vars = (v: Record<string, string | number>) => v as React.CSSProperties;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-paused");

function Badge({ tech, icons }: { tech: Tech; icons: Icons }) {
  const logo = tech.brand ? icons[tech.brand] : undefined, Glyph = glyphs[tech.glyph ?? "shield"];
  return (
    <li className="ex-badge" style={logo && vars({ "--c": logo.c })}>
      {logo ? <svg viewBox={`0 0 ${logo.box ?? 24} ${logo.box ?? 24}`} aria-hidden fill="currentColor"><path d={logo.d} /></svg> : <Glyph strokeWidth={1.8} aria-hidden />}
      {tech.name}{tech.tip && <><span className="sr-only">: {tech.tip}</span><span className="ex-tip" aria-hidden>{tech.tip}</span></>}
    </li>
  );
}

export function Expertise({ icons, metrics }: { icons: Icons; metrics: { value: string; unit?: string; label: string }[] }) {
  const root = useRef<HTMLElement>(null);
  const [sel, setSel] = useState(0);
  const [stage, setStage] = useState<"rest" | "flat" | "opening">("rest");
  const [tour, setTour] = useState<"off" | "play" | "pause" | "done">("off");
  const [live, setLive] = useState(false);

  const pick = useCallback((i: number) => { setTour("off"); setSel(i); }, []);
  const step = (d: number) => pick((sel + d + layers.length) % layers.length);
  const next = useCallback(() => { if (sel < layers.length - 1) setSel(sel + 1); else setTour("done"); }, [sel]);
  const explore = () => { setSel(0); setTour("play"); };

  // With reduced motion the progress bar does not animate, so a plain timer moves the walkthrough on.
  useEffect(() => {
    if (tour !== "play" || !live || !matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(next, DWELL);
    return () => clearTimeout(t);
  }, [tour, live, next]);

  useIdleLayout(root);

  // Entrance: the server sends the finished section. Parts below the screen are hidden here, then shown as they are reached.
  useEffect(() => {
    const el = root.current!, watch = new IntersectionObserver((es) => setLive(es.at(-1)!.isIntersecting));
    watch.observe(el);
    const timers: ReturnType<typeof setTimeout>[] = [], undo: (() => void)[] = [];
    if (still() || el.getBoundingClientRect().top < innerHeight * 0.85) return () => watch.disconnect();
    const parts = [...el.querySelectorAll<HTMLElement>("[data-part]")], numbers = [...el.querySelectorAll<HTMLElement>("[data-number]")];
    parts.forEach((p) => { p.dataset.ex = "wait"; });
    numbers.forEach((n) => { n.textContent = "0"; });
    setStage("flat");
    let t0 = 0;
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const p = e.target as HTMLElement, part = p.dataset.part!;
      seen.unobserve(p);
      t0 ||= performance.now();
      const due = part === "stack" ? 0.5 : part === "panel" ? 1.7 : 0, wait = Math.max(0, due - (performance.now() - t0) / 1000);
      p.style.setProperty("--wait", `${wait.toFixed(2)}s`);
      p.dataset.ex = "in";
      if (part === "stack") timers.push(setTimeout(() => setStage("opening"), wait * 1000 + 300), setTimeout(() => setStage("rest"), wait * 1000 + 1500));
      if (part === "metrics") numbers.forEach((n, i) => timers.push(setTimeout(() => undo.push(countTo(n, n.dataset.number!, 1300, () => n.animate({ transform: ["none", "translateY(-5px) scale(1.06)", "translateY(1px)", "none"] }, { duration: 460, easing: "ease-out" }))), 120 * i)));
    }), { rootMargin: "0px 0px -14% 0px" });
    parts.forEach((p) => seen.observe(p));
    return () => { watch.disconnect(); seen.disconnect(); timers.forEach(clearTimeout); undo.forEach((f) => f()); setStage("rest"); parts.forEach((p) => { delete p.dataset.ex; }); numbers.forEach((n) => { n.textContent = n.dataset.number!; }); };
  }, []);

  const word = (w: string, i: number, blue = false) => <span key={w + i}><span className="h-mask"><span className={blue ? "ex-word ex-blue" : "ex-word"} style={vars({ "--i": i })}>{w}</span></span>{" "}</span>;
  return (
    <section ref={root} id="expertise" aria-labelledby="ex-title" className={`ex ${displayFonts}`} data-live={live || undefined}>
      <div className="ex-wrap" data-later>
        <header className="ex-head" data-part="head">
          <p className="ex-eyebrow"><i aria-hidden />Technical expertise</p>
          <div className="ex-intro">
            <h2 id="ex-title" className="ex-title"><span className="block">{"Security at every layer.".split(" ").map((w, i) => word(w, i))}</span><span className="block">{"From code to cloud.".split(" ").map((w, i) => word(w, i + 4, true))}</span></h2>
            <p className="ex-lead">From reviewing source code across 10+ programming languages to securing enterprise cloud infrastructure, I integrate security throughout the software development lifecycle.</p>
          </div>
        </header>

        <div className="ex-explorer">
          <div className="ex-stagebox" data-part="stack" data-later>
            <ExpertiseStack selected={stage === "flat" || stage === "opening" ? -1 : sel} current={sel} stage={stage} onPick={pick} />
            <div className="ex-toggle"><MotionToggle /></div>
          </div>

          <div className="ex-side" data-part="panel" data-later>
            <div className="ex-panels">
              {layers.map((l, i) => { const Icon = layerIcon[l.id], on = i === sel; return (
                <div key={l.id} role="tabpanel" id={`ex-panel-${l.id}`} aria-labelledby={`ex-tab-${l.id}`} tabIndex={on ? 0 : -1} className="ex-panel" data-on={on || undefined}>
                  <div className="ex-phead">
                    <span className="ex-picon" aria-hidden><Icon size={28} strokeWidth={1.6} /></span>
                    <div><p className="ex-num"><b>0{i + 1}</b> / 0{layers.length}<span>{l.name}</span></p><h3 className="ex-ptitle">{l.title}</h3></div>
                  </div>
                  <p className="ex-ptext">{l.text}</p>
                  <div className="ex-cols">
                    <div><h4>Core capabilities</h4><ul className="ex-checks">{l.capabilities.map((c) => <li key={c}><Check size={17} strokeWidth={2.6} aria-hidden />{c}</li>)}</ul></div>
                    <div><h4>In practice</h4><ul className="ex-practice">{l.practice.map((c) => <li key={c}>{c}</li>)}</ul></div>
                  </div>
                  <div><h4>Tools</h4><ul className="ex-badges">{l.tools.map((t) => <Badge key={t.name} tech={t} icons={icons} />)}</ul></div>
                  {l.languages && <div><h4>Languages include</h4><ul className="ex-badges">{l.languages.map((t) => <Badge key={t.name} tech={t} icons={icons} />)}</ul></div>}
                  <div><h4>Frameworks</h4><p className="ex-fw">{l.frameworks.map((f) => <span key={f}>{f}</span>)}</p></div>
                </div>
              ); })}
            </div>
            <div className="ex-nav" data-tour={tour} style={vars({ "--dwell": `${DWELL}ms` })}>
              <button type="button" className="ex-btn" onClick={() => step(-1)} aria-label="Previous layer"><ArrowLeft size={19} aria-hidden /></button>
              <div className="ex-progress" aria-hidden>{layers.map((l, i) => <span key={l.id} data-at={i < sel || (i === sel && tour !== "play" && tour !== "pause") ? "full" : i === sel ? "now" : undefined}><i key={`${tour === "off"}${sel}`} onAnimationEnd={i === sel && tour === "play" ? next : undefined} /></span>)}</div>
              <button type="button" className="ex-btn" onClick={() => step(1)} aria-label="Next layer"><ArrowRight size={19} aria-hidden /></button>
              {tour === "off" || tour === "done"
                ? <button type="button" className="ex-btn ex-go" onClick={explore}>{tour === "done" ? <RotateCcw size={18} aria-hidden /> : <Play size={17} aria-hidden />}{tour === "done" ? "Replay walkthrough" : "Explore all layers"}</button>
                : <span className="ex-go-pair"><button type="button" className="ex-btn ex-go" onClick={() => setTour(tour === "play" ? "pause" : "play")}>{tour === "play" ? <Pause size={18} aria-hidden /> : <Play size={17} aria-hidden />}{tour === "play" ? "Pause" : "Resume"}</button><button type="button" className="ex-btn" onClick={explore} aria-label="Replay walkthrough from the first layer"><RotateCcw size={18} aria-hidden /></button></span>}
            </div>
          </div>
        </div>

        <ul className="ex-metrics" data-part="metrics" aria-label="Experience in numbers">
          {metrics.map((m, i) => { const Icon = metricIcon[i]; return (
            <li key={m.label}><Icon size={22} strokeWidth={1.6} aria-hidden /><span className="sr-only">{m.value} {m.unit} {m.label}</span>
              <div aria-hidden><p className="h-num"><span className="h-count"><span className="invisible">{m.value}</span><span data-number={m.value}>{m.value}</span></span>{m.unit && <small>{m.unit}</small>}</p><p className="ex-mlabel">{m.label}</p></div></li>
          ); })}
        </ul>

        <Grid icons={icons} />
      </div>
    </section>
  );
}

function Grid({ icons }: { icons: Icons }) {
  const grid = useRef<HTMLUListElement>(null);
  const before = useRef<Map<string, DOMRect> | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const shown = expertise.filter((a) => filter === "all" || a.in.includes(filter)), ids = shown.map((a) => a.id);
  const wide = spans(ids, 3), mid = spans(ids, 2);

  const choose = (f: Filter) => {
    if (f === filter) return;
    before.current = new Map([...grid.current!.children].filter((c) => !(c as HTMLElement).hidden).map((c) => [(c as HTMLElement).dataset.id!, c.getBoundingClientRect()]));
    setFilter(f);
  };
  // Cards that stay glide from their old place to the new one. Cards that join fade in.
  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    [...grid.current!.children].filter((c) => !(c as HTMLElement).hidden).forEach((c, i) => {
      const was = old.get((c as HTMLElement).dataset.id!), now = c.getBoundingClientRect();
      (c as HTMLElement).dataset.ex = "in";
      c.animate(was ? { transform: [`translate(${was.left - now.left}px, ${was.top - now.top}px)`, "none"] } : { opacity: [0, 1], transform: ["translateY(26px) scale(.96)", "none"] },
        { duration: was ? 620 : 480, delay: was ? 0 : 60 * Math.min(i, 5), easing: "cubic-bezier(.25, 1.25, .4, 1)", fill: "backwards" });
    });
  }, [filter]);

  // Without a mouse, the card nearest the middle of the screen is the active one.
  useEffect(() => {
    if (!matchMedia("(hover: none)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver((es) => es.forEach((e) => (e.target.firstElementChild as HTMLElement).toggleAttribute("data-active", e.isIntersecting)), { rootMargin: "-46% 0px -46% 0px" });
    [...grid.current!.children].forEach((c) => seen.observe(c));
    return () => seen.disconnect();
  }, []);

  return (
    <div className="ex-areas">
      <div className="ex-gridhead" data-part="filters">
        <h3 className="ex-sub">What I work with</h3>
        <p className="ex-count" role="status">{filter === "all" ? `All ${expertise.length} areas` : `${shown.length} of ${expertise.length} areas`}{filter !== "all" && <button type="button" onClick={() => choose("all")}>Show all</button>}</p>
        <div className="ex-filters" role="group" aria-label="Filter expertise">{filters.map((f) => <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => choose(f.id)}>{f.name}</button>)}</div>
      </div>
      <ul ref={grid} className="ex-grid">
        {expertise.map((a) => { const at = ids.indexOf(a.id); return (
          <li key={a.id} data-id={a.id} data-part="card" data-later hidden={at < 0} style={vars({ "--w3": wide[at] ?? 1, "--w2": mid[at] ?? 1, "--i": expertise.indexOf(a) % 3 })} data-w3={wide[at]} data-w2={mid[at]}><Card area={a} icons={icons} /></li>
        ); })}
      </ul>
    </div>
  );
}

function Card({ area, icons }: { area: Area; icons: Icons }) {
  const [open, setOpen] = useState(false);
  const Icon = areaIcon[area.id];
  const active = (on: boolean) => (e: React.PointerEvent<HTMLElement> | React.FocusEvent<HTMLElement>) => {
    if ("pointerType" in e && e.pointerType !== "mouse") return;
    e.currentTarget.toggleAttribute("data-active", on);
    if (!on) ["--tx", "--ty"].forEach((v) => e.currentTarget.style.removeProperty(v));
  };
  const aim = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const s = e.currentTarget.style, r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    s.setProperty("--mx", `${x * 100}%`); s.setProperty("--my", `${y * 100}%`);
    s.setProperty("--tx", `${(0.5 - y) * 5}deg`); s.setProperty("--ty", `${((x - 0.5) * 1800) / r.width}deg`);
  };
  return (
    <article className="ex-card" data-area={area.id} onPointerEnter={active(true)} onPointerLeave={active(false)} onFocus={active(true)} onBlur={active(false)} onPointerMove={aim}>
      <span className="ex-spot" aria-hidden />
      <div className="ex-copy">
        <div className="ex-chead"><span className="ex-cicon" aria-hidden><Icon size={23} strokeWidth={1.7} /></span><h4>{area.name}</h4></div>
        <p className="ex-ctext">{area.text}</p>
        {area.highlight && <p className="ex-high"><b>{area.highlight.value}</b> {area.highlight.label}</p>}
      </div>
      <div className="ex-art" aria-hidden><ExpertiseArt id={area.id} icons={icons} /></div>
      <div className="ex-more">
        <ul className="ex-badges">{area.items.map((t) => <Badge key={t.name} tech={t} icons={icons} />)}</ul>
        <button type="button" className="ex-expand" aria-expanded={open} aria-controls={`ex-d-${area.id}`} onClick={() => setOpen(!open)}>How I’ve used it<span className="sr-only">: {area.name}</span><ChevronDown size={18} aria-hidden /></button>
        <div id={`ex-d-${area.id}`} className="ex-details" data-open={open || undefined}><ul>{area.details.map((d) => <li key={d}>{d}</li>)}</ul></div>
      </div>
    </article>
  );
}
