"use client";
import { BookOpenCheck, Check, ClipboardList, Compass, FileText, Lock, Radar, RefreshCw, ShieldCheck, Sparkles, UserCheck, Wrench, Inbox } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ApexMark } from "@/components/project-icons";
import { usePaused } from "@/components/motion-toggle";
import type { Project } from "@/content/projects";
import { countTo } from "@/lib/count";

const vars = (v: Record<string, string | number>) => v as React.CSSProperties;
const LENGTH: Record<Project["slug"], [steps: number, ms: number]> = { apex: [8, 620], cybersure: [7, 900], "executive-dashboard": [4, 420], "vapt-framework": [6, 620], "testing-standards": [7, 420] };

/**
 * Plays a preview once, step by step, when it is first seen. Step `last` is the finished picture: it is what the server
 * sends, what reduced motion and paused visitors see, and where every run ends. A new `again` value replays it.
 */
function useSteps(last: number, ms: number, again: number, auto: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(last);
  const [seen, setSeen] = useState(false);
  const paused = usePaused();
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-paused")) return;
    if (!auto && el.getBoundingClientRect().top < innerHeight) return;
    setStep(0);
    const watch = new IntersectionObserver((es) => setSeen(es.at(-1)!.isIntersecting), { threshold: 0.3 });
    watch.observe(el);
    return () => { watch.disconnect(); setStep(last); };
  }, [last, auto]);
  useEffect(() => { if (again && !matchMedia("(prefers-reduced-motion: reduce)").matches) setStep((s) => (s === last ? 1 : s)); }, [again, last]);
  useEffect(() => { if (paused) setStep(last); }, [paused, last]);
  useEffect(() => {
    if (step >= last || (!seen && !again)) return;
    const t = setTimeout(() => setStep(step + 1), step ? ms : 350);
    return () => clearTimeout(t);
  }, [step, seen, again, last, ms]);
  return { ref, step };
}

/** Counts up when `on` becomes true. Shows the final value otherwise. */
function Count({ value, on }: { value: string; on: boolean }) {
  const ref = useRef<HTMLSpanElement>(null), was = useRef(on);
  useEffect(() => {
    const start = on && !was.current;
    was.current = on;
    if (start) return countTo(ref.current!, value, 900, () => {});
  }, [on, value]);
  return <span ref={ref}>{value}</span>;
}

type P = { step: number };
const on = (v: boolean) => v || undefined;

const findings = [["High", "Screen opens without sign-in"], ["Medium", "App data can be backed up"], ["Low", "Debug text left in build"]] as const;
const sevs = [["High", 2], ["Medium", 3], ["Low", 4]] as const;

function Apex({ step }: P) {
  const done = Math.min(step, 7) / 7;
  return (
    <>
      <div className="pv-win ax-win" data-s data-on={on(step >= 1)}>
        <div className="pv-bar"><ApexMark /><b>APEX Security</b><span>Android assessment</span></div>
        <div className="ax-body">
          <div className="ax-row"><p><span>Sample app</span><b><Count value="100" on={step >= 7} />%</b></p><i className="pv-track"><i style={{ transform: `scaleX(${done})` }} /></i></div>
          <div className="ax-row"><p><span>Findings by severity</span></p>
            <div className="ax-sev">{sevs.map(([n, v], i) => <i key={n} data-sev={n} data-s="grow" data-on={on(step >= 3 + i)} style={vars({ flexGrow: v })} />)}</div>
            <p className="pv-key">{sevs.map(([n, v]) => <span key={n}><i data-sev={n} />{n} {v}</span>)}</p>
          </div>
          <ul className="ax-find">{findings.map(([n, t], i) => <li key={t} data-s="left" data-on={on(step >= 3 + i)}><i data-sev={n} /><span>{t}</span></li>)}</ul>
          <p className="ax-ai" data-s data-on={on(step >= 6)}><Sparkles size={15} />AI-assisted analysis<em>Planned</em></p>
        </div>
      </div>
      <div className="ax-bits">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} data-on={on(step >= 2 && step < 6)} style={vars({ "--i": i })} />)}</div>
      <div className="ax-phone" data-s="phone" data-on={on(step >= 1)}>
        <div className="ax-screen"><i className="cam" /><b>Sample app</b><i className="art-hero" /><span><i /><i /></span><i className="ln" /><i className="ln" /><i className="btn2" /><i className="ax-scan" data-on={on(step >= 2 && step < 6)} /></div>
      </div>
      <div className="ax-report" data-s="right" data-on={on(step >= 7)}><p><FileText size={16} />Report</p><i /><i /><i /><span><Check size={13} strokeWidth={3} />Preview ready</span></div>
    </>
  );
}

const stages = [["Request submitted", Inbox], ["Assessment assigned", UserCheck], ["Testing in progress", Radar], ["Findings reported", FileText], ["Remediation", Wrench], ["Revalidation", RefreshCw], ["Closure", Lock]] as const;
/** Of 12, at each stage. */
const fixed = [0, 0, 0, 0, 0, 6, 10, 12];

function Cybersure({ step }: P) {
  const at = Math.max(step, 1), name = stages[at - 1][0];
  return (
    <div className="pv-win cs-win" data-s data-on={on(step >= 1)}>
      <div className="pv-bar"><ShieldCheck size={18} /><b>Cybersure</b><span>Assessments</span></div>
      <div className="cs-body">
        <div className="cs-tile cs-req"><small>Request 1042</small><b>Sample app</b><p className="cs-pill" key={name}>{name}</p></div>
        <div className="cs-tile"><small>Engineers</small><p className="cs-who">{["AB", "CD"].map((n, i) => <i key={n} data-s="pop" data-on={on(step >= 2)}>{n}</i>)}<span data-s data-on={on(step >= 2)}>Sample team</span></p></div>
        <div className="cs-tile"><small>SLA target</small><b>Day {Math.min(at * 2, 14)} of 20</b><i className="pv-track ok"><i style={{ transform: `scaleX(${(at * 2) / 20})` }} /></i></div>
        <div className="cs-tile"><small>Findings fixed</small><b>{fixed[at]} of 12</b><i className="pv-track"><i style={{ transform: `scaleX(${fixed[at] / 12})` }} /></i></div>
        <div className="cs-flow"><p><span>Stage {at} of 7</span><b key={name}>{name}</b></p>
          <div className="cs-line"><i className="cs-rail"><i style={{ transform: `scaleX(${(at - 1) / 6})` }} /></i><i className="cs-dot" style={{ transform: `translateX(${((at - 1) / 6) * 100}%)` }}><i /></i>
            <ol>{stages.map(([n, Icon], i) => <li key={n} data-on={on(step > i + 1 || step === 7)} data-now={on(step === i + 1 && step < 7)}><Icon size={15} /><i><Check size={11} strokeWidth={4} /></i></li>)}</ol>
          </div>
        </div>
      </div>
    </div>
  );
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
type Team = { bars: number[]; sev: [number, number, number]; fixed: number };
/** Fictional. "All teams" is the sum of the other two. */
export const demoTeams: Record<"All teams" | "In-house" | "Partners", Team> = {
  "All teams": { bars: [5, 7, 6, 9, 10, 11], sev: [18, 42, 36], fixed: 69 },
  "In-house": { bars: [3, 4, 4, 5, 6, 6], sev: [10, 24, 20], fixed: 41 },
  Partners: { bars: [2, 3, 2, 4, 4, 5], sev: [8, 18, 16], fixed: 28 },
};
const sum = (a: readonly number[]) => a.reduce((x, y) => x + y, 0), pct = (a: number, b: number) => `${Math.round((a / b) * 100)}%`;
const names = ["High", "Medium", "Low"];

/** The leadership dashboard. Also used, with a team switch, inside its case study. */
export function Dashboard({ step, team = "All teams" }: P & { team?: keyof typeof demoTeams }) {
  const d = demoTeams[team], total = sum(d.sev), rows = team === "All teams" ? (["In-house", "Partners"] as const) : [team];
  let from = 0;
  return (
    <div className="pv-win ed-win">
      <div className="ed-kpis">{[["Assessments", String(sum(d.bars))], ["Findings", String(total)], ["Fixed", pct(d.fixed, total)]].map(([l, v], i) => <p key={l} data-s style={vars({ "--i": i })} data-on={on(step >= 1)}><small>{l}</small><b>{v.endsWith("%") ? v : <Count key={v} value={v} on={step >= 1} />}</b></p>)}</div>
      <div className="ed-tile" data-s style={vars({ "--i": 1 })} data-on={on(step >= 1)}><small>Tests by month</small>
        <div className="ed-bars">{d.bars.map((v, i) => <p key={months[i]} title={`${months[i]}: ${v} assessments`}><u style={{ height: `${(v / 11) * 100}%` }}><b>{v}</b><i data-s="up" data-on={on(step >= 2)} style={vars({ "--i": i })} /></u><span>{months[i]}</span></p>)}</div>
      </div>
      <div className="ed-tile ed-sev" data-s style={vars({ "--i": 2 })} data-on={on(step >= 1)}><small>Severity</small>
        <div className="ed-ring"><svg viewBox="0 0 84 84"><g transform="rotate(-90 42 42)">{d.sev.map((v, i) => { const a = (from / total) * 100, l = (v / total) * 100; from += v; return <circle key={names[i]} cx="42" cy="42" r="33" pathLength={100} data-sev={names[i]} data-draw data-on={on(step >= 3)} style={vars({ "--l": l - 1.6, strokeDashoffset: -a, "--i": i })}><title>{`${names[i]}: ${v} findings`}</title></circle>; })}</g><text x="42" y="47">{total}</text></svg>
          <ul>{d.sev.map((v, i) => <li key={names[i]}><i data-sev={names[i]} />{names[i]}<b>{v}</b></li>)}</ul></div>
      </div>
      <div className="ed-tile ed-fix" data-s style={vars({ "--i": 3 })} data-on={on(step >= 1)}><small>Findings fixed by team</small>{rows.map((r) => { const t = demoTeams[r]; return <p key={r}><span>{r}</span><i className="pv-track"><i style={{ transform: `scaleX(${step >= 4 ? t.fixed / sum(t.sev) : 0})` }} /></i><b>{pct(t.fixed, sum(t.sev))}</b></p>; })}</div>
    </div>
  );
}

const ring = [["Planning", Compass], ["Assessment", Radar], ["Reporting", FileText], ["Remediation", Wrench], ["Validation", BookOpenCheck]] as const;
const spot = (i: number, r = 92) => [180 + r * 1.28 * Math.sin((i * 2 * Math.PI) / 5), 134 - r * Math.cos((i * 2 * Math.PI) / 5)];

function Framework({ step }: P) {
  const [gx, gy] = spot(Math.min(Math.max(step, 1), 5) - 1);
  return (
    <svg viewBox="0 0 360 282" className="pv-svg">
      <g className="fw-links">{ring.map((_, i) => { const [x, y] = spot(i), [a, b] = spot(i + 1); return <g key={i}><path d={`M${x} ${y}L${a} ${b}`} className="base" /><path d={`M${x} ${y}L${a} ${b}`} pathLength={1} className="draw" data-on={on(step >= i + 2)} /></g>; })}</g>
      <g data-s="pop" data-on={on(step >= 6)} className="fw-shield"><circle cx="180" cy="134" r="41" /><ShieldCheck x={155} y={109} width={50} height={50} strokeWidth={1.5} /></g>
      <g className="fw-dot" style={{ transform: `translate(${gx}px, ${gy}px)` }}><circle r="33" data-on={on(step < 6)} /></g>
      {ring.map(([n, Icon], i) => { const [x, y] = spot(i); return (
        <g key={n} data-s="pop" data-on={on(step >= i + 1)} className="fw-node"><circle cx={x} cy={y} r="25" /><Icon x={x - 12} y={y - 12} width={24} height={24} strokeWidth={1.7} /><text x={x} y={y + 43}>{n}</text>
          <g data-s="pop" data-on={on(step >= i + 2)} className="fw-ok"><circle cx={x + 19} cy={y - 18} r="9" /><path d={`M${x + 15} ${y - 18}l3 3 5.5-6`} /></g></g>
      ); })}
    </svg>
  );
}

const checks = ["Storage", "Cryptography", "Authentication", "Network"];
function Standards({ step }: P) {
  return (
    <svg viewBox="0 0 360 282" className="pv-svg">
      <g data-s="left" data-on={on(step >= 1)}><rect x="12" y="24" width="196" height="146" rx="11" className="st-win" /><path d="M12 50H208" className="st-line" />{[27, 40, 53].map((x) => <circle key={x} cx={x} cy="37" r="3.5" className="st-mut" />)}<text x="196" y="42" className="st-sm" textAnchor="end">Desktop client</text>
        <rect x="24" y="62" width="44" height="96" rx="6" className="st-box" />{[72, 86, 100].map((y) => <rect key={y} x="31" y={y} width="30" height="6" rx="3" className="st-mut" />)}<rect x="78" y="62" width="118" height="40" rx="6" className="st-box" /><path d="M88 92l18-14 16 8 22-14 20 10 22-12" className="st-acc" />{[114, 130, 146].map((y, i) => <rect key={y} x="112" y={y} width={84 - i * 14} height="7" rx="3.5" className="st-mut" />)}</g>
      <g data-s="right" data-on={on(step >= 1)}><rect x="36" y="104" width="82" height="164" rx="15" className="st-phone" /><rect x="42" y="110" width="70" height="152" rx="10" className="st-screen" /><circle cx="77" cy="118" r="2.6" className="st-mut" /><rect x="49" y="130" width="56" height="38" rx="7" className="st-hero" /><path d="M70 149l5 5 10-11" className="st-tick" />{[178, 196, 214].map((y) => <g key={y}><rect x="49" y={y} width="56" height="13" rx="4" className="st-box" /><rect x="54" y={y + 4} width="30" height="5" rx="2.5" className="st-mut" /></g>)}<rect x="49" y="238" width="56" height="15" rx="7.5" className="st-fill" /></g>
      <g className="st-list">{checks.map((c, i) => <g key={c} data-s="left" data-on={on(step >= 2 + i)}><circle cx="234" cy={152 + i * 30} r="10" className="st-ring" /><path d={`M229.5 ${152 + i * 30}l3.5 3.5 6-7`} className="st-tick" data-s="pop" data-on={on(step >= 3 + i)} /><text x="253" y={157 + i * 30}>{c}</text></g>)}</g>
      <g data-s="pop" data-on={on(step >= 7)} className="st-shield"><circle cx="172" cy="214" r="35" /><ShieldCheck x={150} y={192} width={44} height={44} strokeWidth={1.6} /></g>
      <ClipboardList x={326} y={28} width={22} height={22} strokeWidth={1.6} className="st-clip" />
    </svg>
  );
}

const art = { apex: Apex, cybersure: Cybersure, "executive-dashboard": Dashboard, "vapt-framework": Framework, "testing-standards": Standards };

/** Decorative: the card's text says everything a reader needs. */
export function Preview({ slug, label, again = 0, auto = false }: { slug: Project["slug"]; label: string; again?: number; auto?: boolean }) {
  const [last, ms] = LENGTH[slug], { ref, step } = useSteps(last, ms, again, auto), Art = art[slug];
  return (
    <div ref={ref} className="pv" data-pv={slug} data-step={step} data-done={on(step === last)} aria-hidden>
      <Art step={step} />
      {slug === "testing-standards" && <p className="st-60"><b><Count value="60" on={step >= 1} /></b><span>thick-client<br />test cases</span></p>}
      <span className="pv-tag">{label}</span>
    </div>
  );
}
