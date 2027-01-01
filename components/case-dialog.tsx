"use client";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { CaseStudy } from "@/components/case-study";
import { projects } from "@/content/projects";

export type CaseDialogProps = { index: number; onClose: () => void; onGo: (i: number) => void };

/** Full-screen case study. The native dialog keeps focus inside and makes the page behind it inert. */
export function CaseDialog({ index, onClose, onGo }: CaseDialogProps) {
  const box = useRef<HTMLDialogElement>(null), bar = useRef<HTMLElement>(null);
  const p = projects[index], count = projects.length, prev = (index + count - 1) % count, next = (index + 1) % count;
  useLayoutEffect(() => {
    const d = box.current!;
    if (index < 0) { if (d.open) d.close(); return; }
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    bar.current!.style.transform = "scaleX(0)";
    d.querySelector<HTMLElement>(".cs-title")!.focus({ preventScroll: true });
  }, [index]);
  const read = () => { const d = box.current!; bar.current!.style.transform = `scaleX(${Math.min(1, d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight))})`; };
  return (
    <dialog ref={box} className="pj-dialog" aria-labelledby={p && `case-${p.slug}`} onScroll={read} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      {p && <>
        <div className="pj-dbar">
          <button type="button" className="pj-btn" onClick={onClose}><ArrowLeft size={18} aria-hidden />Back to projects</button>
          <span>{index + 1} of {count}</span>
          <button type="button" className="pj-btn pj-sq" onClick={() => onGo(prev)} aria-label={`Previous project: ${projects[prev].name}`}><ArrowLeft size={19} aria-hidden /></button>
          <button type="button" className="pj-btn pj-sq" onClick={() => onGo(next)} aria-label={`Next project: ${projects[next].name}`}><ArrowRight size={19} aria-hidden /></button>
          <button type="button" className="pj-btn pj-sq" onClick={onClose} aria-label="Close case study"><X size={20} aria-hidden /></button>
          <i ref={bar} className="pj-read" style={{ background: p.accent }} aria-hidden />
        </div>
        <div className="pj-dbody" key={p.slug}>
          <CaseStudy p={p} />
          <nav className="pj-dnav" aria-label="More projects">{([["Previous project", prev], ["Next project", next]] as const).map(([l, i]) => <button key={l} type="button" onClick={() => onGo(i)} style={{ "--a": projects[i].accent } as React.CSSProperties}><small>{l}</small>{projects[i].name}</button>)}</nav>
        </div>
      </>}
    </dialog>
  );
}
