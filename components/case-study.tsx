"use client";
import { BookOpen, Brain, Building2, Check, ClipboardCheck, ClipboardList, Compass, Database, FileText, Handshake, Inbox, Link2, LockKeyhole, type LucideIcon, ChartNoAxesCombined, PackageOpen, Radar, RefreshCw, Route, Search, ShieldCheck, Smartphone, Users, Wrench } from "lucide-react";
import { useState } from "react";
import { ProjectIcon } from "@/components/project-icons";
import { Dashboard, demoTeams, Preview } from "@/components/project-previews";
import type { Icon, Project, Stage } from "@/content/projects";

const icons: Record<Icon, LucideIcon> = { phone: Smartphone, unpack: PackageOpen, search: Search, brain: Brain, route: Route, inbox: Inbox, users: Users, scan: Radar, file: FileText, wrench: Wrench, refresh: RefreshCw, lock: LockKeyhole, building: Building2, handshake: Handshake, database: Database, chart: ChartNoAxesCombined, compass: Compass, shield: ShieldCheck, book: BookOpen, list: ClipboardList, link: Link2, check: ClipboardCheck };
const vars = (v: Record<string, string | number>) => v as React.CSSProperties;

/** The whole case study. Used by the full-screen view on the home page and by /projects/[slug]. */
export function CaseStudy({ p, page = false }: { p: Project; page?: boolean }) {
  const H = page ? "h1" : "h2", S = page ? "h2" : "h3";
  const parts: [string, React.ReactNode][] = [
    ["Project overview", <p key="o" className="cs-big">{p.overview}</p>],
    ["The challenge", <p key="c">{p.challenge}</p>],
    ["My contribution", <ul key="m" className="cs-did">{p.contribution.map((d) => <li key={d}><Check size={18} strokeWidth={2.6} aria-hidden />{d}</li>)}</ul>],
    ["The solution", <p key="s">{p.solution}</p>],
    ["Architecture & workflow", <Flow key="f" {...p.flow} />],
  ];
  if (p.slug === "executive-dashboard") parts.push(["Try the dashboard", <TryDashboard key="t" />]);
  if (p.built) parts.push([p.built.label, <ul key="b" className="pj-badges cs-tech">{p.built.items.map((t) => <li key={t}>{t}</li>)}</ul>]);
  parts.push(["Key capabilities", <ul key="k" className="cs-caps">{p.capabilities.map((c) => <li key={c.name} data-state={c.state}><b>{c.name}</b>{c.state && <span>{c.state}</span>}<p>{c.text}</p></li>)}</ul>]);
  if (p.impact) parts.push(["Business impact", <div key="i">{p.impact.figures && <dl className="cs-figs">{p.impact.figures.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>}<ul className="cs-did">{p.impact.points.map((d) => <li key={d}><Check size={18} strokeWidth={2.6} aria-hidden />{d}</li>)}</ul></div>]);
  if (p.decisions) parts.push(["Engineering decisions & lessons", <ul key="d" className="cs-why">{p.decisions.map((d) => <li key={d.title}><b>{d.title}</b><p>{d.text}</p></li>)}</ul>]);

  return (
    <article className="cs" style={vars({ "--a": p.accent })}>
      <header className="cs-head">
        <div>
          <div className="pj-top"><span className="pj-icon" aria-hidden><ProjectIcon slug={p.slug} /></span><p className="pj-cat">{p.category}</p></div>
          <H className="cs-title" id={`case-${p.slug}`} tabIndex={-1}>{p.name}</H>
          <p className="pj-own"><span>{p.ownership}</span>{p.status && <span className="pj-status"><i aria-hidden />{p.status}</span>}</p>
          <p className="cs-lead">{p.summary}</p>
          {p.isPrivate && <p className="cs-private"><LockKeyhole size={17} aria-hidden />Private enterprise project — sanitised overview.</p>}
          {p.repo && <a href={p.repo} className="pj-btn">View source</a>}
        </div>
        <Preview slug={p.slug} label={p.demo} auto={!page} />
      </header>
      {parts.map(([title, body], i) => (
        <section key={title} className="cs-part" style={vars({ "--n": i })}><S><span>{String(i + 1).padStart(2, "0")}</span>{title}</S><div>{body}</div></section>
      ))}
    </article>
  );
}

/** Choose a step to read what happens there. */
function Flow({ intro, stages }: { intro: string; stages: Stage[] }) {
  const [at, setAt] = useState(0), s = stages[at];
  return (
    <div className="cs-map">
      <p>{intro}</p>
      <ol>{stages.map((x, i) => { const Icon = icons[x.icon]; return <li key={x.name} data-planned={x.planned || undefined}><button type="button" aria-pressed={i === at} onClick={() => setAt(i)}><i><Icon size={22} strokeWidth={1.7} aria-hidden /></i>{x.name}{x.planned && <em>Planned</em>}</button></li>; })}</ol>
      <p className="cs-say" role="status" key={at}><b>{s.name}</b>{s.text}</p>
    </div>
  );
}

function TryDashboard() {
  const teams = Object.keys(demoTeams) as (keyof typeof demoTeams)[], [team, setTeam] = useState(teams[0]), d = demoTeams[team];
  const findings = d.sev.reduce((a, b) => a + b);
  return (
    <div className="cs-try">
      <p>Switch teams to see how the same view answers for each one. All figures are fictional.</p>
      <div className="cs-teams" role="group" aria-label="Team">{teams.map((t) => <button key={t} type="button" aria-pressed={t === team} onClick={() => setTeam(t)}>{t}</button>)}</div>
      <div className="pv" data-pv="executive-dashboard" data-done aria-hidden><Dashboard step={4} team={team} /><span className="pv-tag">Demonstration data</span></div>
      <p className="sr-only" role="status">{team}: {d.bars.reduce((a, b) => a + b)} assessments and {findings} findings. High {d.sev[0]}, medium {d.sev[1]}, low {d.sev[2]}. {d.fixed} fixed.</p>
    </div>
  );
}
