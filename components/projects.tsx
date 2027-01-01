"use client";
import { ArrowUpRight, Download, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { flushSync } from "react-dom";
import type { CaseDialogProps } from "@/components/case-dialog";
import { ProjectIcon } from "@/components/project-icons";
import { Preview } from "@/components/project-previews";
import { type Project, projects, projectsCta, projectsIntro } from "@/content/projects";
import { displayFonts } from "@/lib/fonts";
import { useIdleLayout } from "@/lib/idle-layout";

const vars = (v: Record<string, string | number>) => v as React.CSSProperties;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const loadDialog = () => import("@/components/case-dialog");
const indexAt = (path: string) => projects.findIndex((p) => path === `/projects/${p.slug}`);

export function Projects({ resume, linkedin }: { resume: string; linkedin: string }) {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(-1);
  const [Dialog, setDialog] = useState<ComponentType<CaseDialogProps> | null>(null);
  const now = useRef(-1);
  const pushed = useRef(false);
  useIdleLayout(root);

  // Parts below the screen are hidden here, then shown as they are reached. The server sends them visible.
  useEffect(() => {
    const el = root.current!;
    if (calm() || document.documentElement.hasAttribute("data-paused") || el.getBoundingClientRect().top < innerHeight * 0.85) return;
    const parts = [...el.querySelectorAll<HTMLElement>("[data-part]")];
    parts.forEach((p) => { p.dataset.ex = "wait"; });
    const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen.unobserve(e.target); (e.target as HTMLElement).dataset.ex = "in"; } }), { rootMargin: "0px 0px -12% 0px" });
    parts.forEach((p) => seen.observe(p));
    return () => { seen.disconnect(); parts.forEach((p) => { delete p.dataset.ex; }); };
  }, []);

  /** Shows project `to` (-1 closes). The card and the full-screen view morph into each other where the browser can do it. */
  const show = useCallback((to: number) => {
    const from = now.current;
    if (to === from) return;
    now.current = to;
    const card = root.current?.querySelector<HTMLElement>(`[data-card="${projects[to < 0 ? from : to].slug}"]`);
    const change = () => flushSync(() => setOpen(to));
    const done = () => { if (to < 0) card?.querySelector<HTMLElement>(".pj-open")?.focus(); };
    if (!document.startViewTransition || calm() || (from >= 0 && to >= 0) || !card) { change(); return done(); }
    if (to >= 0) card.style.viewTransitionName = "project";
    else card.scrollIntoView({ block: "nearest", behavior: "instant" });
    const t = document.startViewTransition(() => { change(); card.style.viewTransitionName = to < 0 ? "project" : ""; done(); });
    t.finished.finally(() => { card.style.viewTransitionName = ""; });
  }, []);

  // The address bar follows the open project, so it can be shared, and the browser's Back button closes it.
  useEffect(() => {
    const sync = () => { const i = indexAt(location.pathname); pushed.current = i >= 0; if (i < 0) show(-1); else loadDialog().then((d) => { setDialog(() => d.CaseDialog); show(i); }); };
    addEventListener("popstate", sync);
    return () => removeEventListener("popstate", sync);
  }, [show]);

  const select = async (e: React.MouseEvent, i: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    const href = `/projects/${projects[i].slug}`;
    try {
      const d = await loadDialog();
      flushSync(() => setDialog(() => d.CaseDialog));
    } catch { location.assign(href); return; }
    history.pushState(null, "", href);
    pushed.current = true;
    show(i);
  };
  const close = useCallback(() => { if (pushed.current) { pushed.current = false; history.back(); } else show(-1); }, [show]);
  const go = useCallback((i: number) => { history.replaceState(null, "", `/projects/${projects[i].slug}`); show(i); }, [show]);

  let n = 0;
  const word = (w: string, blue = false) => { const i = n++; return <span key={i}><span className="h-mask"><span className={blue ? "ex-word pj-blue" : "ex-word"} style={vars({ "--i": i })}>{w}</span></span>{" "}</span>; };
  return (
    <section ref={root} id="projects" aria-labelledby="pj-title" className={`ex pj ${displayFonts}`}>
      <div className="ex-wrap pj-wrap" data-later>
        <header data-part="head" className="pj-head">
          <p className="ex-eyebrow"><i aria-hidden />{projectsIntro.label}</p>
          <div className="ex-intro">
            <h2 id="pj-title" className="ex-title pj-title"><span className="block">{projectsIntro.heading.split(" ").map((w) => word(w))}</span><span className="pj-mark">{projectsIntro.mark.split(" ").map((w) => word(w, true))}<i aria-hidden /></span></h2>
            <p className="ex-lead">{projectsIntro.text}</p>
          </div>
        </header>
        <ul className="pj-grid">
          {projects.map((p, i) => <li key={p.slug} data-part="card" data-later style={vars({ "--i": i < 2 ? i : i - 2 })}><Card p={p} featured={i < 2} onOpen={(e) => select(e, i)} /></li>)}
        </ul>
        <p className="pj-note"><LockKeyhole size={17} aria-hidden />{projectsIntro.note}</p>
        <div className="pj-cta" data-part="cta">
          <div><h3>{projectsCta.heading}</h3><p>{projectsCta.text}</p></div>
          <p className="pj-ctas"><a href={resume} download className="pj-btn pj-btn-hi"><Download size={19} aria-hidden />Download Resume</a><a href={linkedin} target="_blank" rel="noopener noreferrer" className="pj-btn">Connect on LinkedIn<ArrowUpRight size={19} aria-hidden /><span className="sr-only">(opens in a new tab)</span></a></p>
        </div>
      </div>
      {Dialog && <Dialog index={open} onClose={close} onGo={go} />}
    </section>
  );
}

function Card({ p, featured, onOpen }: { p: Project; featured: boolean; onOpen: (e: React.MouseEvent) => void }) {
  const [again, setAgain] = useState(0);
  const aim = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const s = e.currentTarget.style, r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    s.setProperty("--mx", `${x * 100}%`); s.setProperty("--my", `${y * 100}%`);
    s.setProperty("--tx", `${(0.5 - y) * 4}deg`); s.setProperty("--ty", `${(x - 0.5) * (featured ? 4 : 5)}deg`);
  };
  const rest = (e: React.PointerEvent<HTMLElement>) => ["--tx", "--ty"].forEach((v) => e.currentTarget.style.removeProperty(v));
  return (
    <article className="pj-card" data-card={p.slug} data-featured={featured || undefined} style={vars({ "--a": p.accent })}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") { setAgain(again + 1); loadDialog().catch(() => {}); } }} onPointerMove={aim} onPointerLeave={rest}>
      <span className="pj-spot" aria-hidden />
      <Preview slug={p.slug} label={p.demo} again={again} />
      <div className="pj-body">
        <div className="pj-top"><span className="pj-icon" aria-hidden><ProjectIcon slug={p.slug} /></span><p className="pj-cat">{p.category}</p></div>
        <h3 className="pj-name">{p.name}</h3>
        <p className="pj-own"><span>{p.ownership}</span>{p.status && <span className="pj-status"><i aria-hidden />{p.status}</span>}</p>
        <p className="pj-sum">{p.summary}</p>
        <ul className="pj-badges" aria-label="Capabilities">{p.badges.map((b, i) => <li key={b.name} style={vars({ "--n": i })}>{b.name}{b.planned && <em>Planned</em>}</li>)}</ul>
        <Link href={`/projects/${p.slug}`} prefetch={false} onClick={onOpen} className="pj-open">{p.cta}<span className="sr-only">: {p.name} case study</span><ArrowUpRight size={20} aria-hidden /></Link>
      </div>
    </article>
  );
}
