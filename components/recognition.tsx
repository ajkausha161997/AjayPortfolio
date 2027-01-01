"use client";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Award as Ribbon, BookOpen, GraduationCap, MapPin, Maximize2, ShieldHalf, Target } from "lucide-react";
import { LazyMotion, domAnimation, m } from "motion/react";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { AwardEmblem } from "@/components/award-emblem";
import { Stat } from "@/components/motion";
import type { PhotoGallery } from "@/components/photo-gallery";
import { type Award, awards, certifications, education, inProgress, recognition } from "@/content/recognition";
import { displayFonts } from "@/lib/fonts";
import { useSlides } from "@/lib/slides";

const vars = (v: Record<string, string | number>) => v as React.CSSProperties;
const loadGallery = () => import("@/components/photo-gallery");
const photos = awards.flatMap((a) => a.photos);
const still = { duration: 0 };
const years = Array.from({ length: education.to.year - education.from.year + 1 }, (_, i) => education.from.year + i);

/** "wait" while an element is still below the screen, then "done" for good. The server sends "done", so nothing depends on this. */
function useReveal<T extends HTMLElement>(margin: string) {
  const ref = useRef<T>(null);
  const [state, setState] = useState<"wait" | "done">("done");
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-paused") || el.getBoundingClientRect().top < innerHeight * 0.9) return;
    setState("wait");
    const seen = new IntersectionObserver((es) => { const e = es.at(-1)!; if (e.isIntersecting || e.boundingClientRect.top < 0) { seen.disconnect(); setState("done"); } }, { rootMargin: `0px 0px ${margin} 0px` });
    seen.observe(el);
    return () => seen.disconnect();
  }, [margin]);
  return [ref, state] as const;
}

export function Recognition({ icons }: { icons: Record<string, string> }) {
  const [open, setOpen] = useState(-1);
  const [Gallery, setGallery] = useState<ComponentType<React.ComponentProps<typeof PhotoGallery>> | null>(null);
  const [head, headState] = useReveal<HTMLElement>("-12%"), [certs, certState] = useReveal<HTMLDivElement>("-12%"), [edu, eduState] = useReveal<HTMLDivElement>("-14%"), [next, nextState] = useReveal<HTMLDivElement>("-8%");
  const show = (src: string) => loadGallery().then((g) => { setGallery(() => g.PhotoGallery); setOpen(photos.findIndex((p) => p.src === src)); }, () => location.assign(src));
  const ex = (s: "wait" | "done") => (s === "wait" ? "wait" : "in");
  const word = (w: string, i: number, blue = false) => <span key={w}><span className="h-mask"><span className={blue ? "ex-word rc-blue" : "ex-word"} style={vars({ "--i": i })}>{w}</span></span>{" "}</span>;
  return (
    <LazyMotion features={domAnimation} strict>
      <section id="recognition" aria-labelledby="rc-title" className={`ex rc ${displayFonts}`}>
        <div className="ex-wrap">
          <header ref={head} data-ex={ex(headState)} className="rc-head">
            <p className="ex-eyebrow"><i aria-hidden />{recognition.label}</p>
            <div className="ex-intro">
              <h2 id="rc-title" className="ex-title rc-title"><span className="block">{word(recognition.heading, 0)}</span>{recognition.mark.split(" ").map((w, i) => word(w, i + 1, true))}</h2>
              <p className="ex-lead">{recognition.text}</p>
            </div>
          </header>
          <ul className="rc-awards">{awards.map((a, i) => <AwardCard key={a.id} a={a} i={i} onOpen={show} />)}</ul>
          <div className="rc-under">
            <div ref={certs} data-ex={ex(certState)} className="rc-certs">
              <h3 className="rc-sub">Certifications</h3>
              <ul>{certifications.map((c, i) => (
                <li key={c.name} className="rc-cert" style={vars({ "--i": i })}>
                  <span className="rc-mark" data-brand={c.brand} aria-hidden>{c.brand && icons[c.brand] ? <svg viewBox="0 0 24 24" fill="currentColor"><path d={icons[c.brand]} /></svg> : <ShieldHalf size={28} strokeWidth={1.7} />}</span>
                  <div><h4>{c.name}</h4>{(c.issuer || c.date) && <p>{[c.issuer, c.date].filter(Boolean).join(", ")}</p>}{c.url && <a href={c.url} target="_blank" rel="noopener noreferrer">View Credential<span className="sr-only">: {c.name} (opens in a new tab)</span><ArrowUpRight size={17} aria-hidden /></a>}</div>
                  <Ribbon size={24} strokeWidth={1.7} className="rc-ribbon" aria-hidden />
                </li>))}</ul>
            </div>
            <div ref={edu} data-ex={ex(eduState)} className="rc-edu">
              <h3 className="rc-sub">Education</h3>
              <article className="rc-uni">
                <div className="rc-unitop"><Image src={education.logo.src} width={education.logo.width} height={education.logo.height} alt="SRM Institute of Science and Technology logo" /><span className="rc-cap" aria-hidden><GraduationCap size={34} strokeWidth={1.6} /></span></div>
                <div className="rc-unimain">
                  <div><h4>{education.school}</h4><p className="rc-degree">{education.degree}</p><p>{education.field}</p><p className="rc-fact"><MapPin size={17} aria-hidden />{education.place}</p></div>
                  <p className="rc-score"><Stat value={education.score} /><small>Academic Score</small></p>
                </div>
                <div className="rc-years">
                  <p><span className="sr-only">Duration: </span><span>{education.from.month} {education.from.year}</span><span className="sr-only"> to </span><span>{education.to.month} {education.to.year}</span></p>
                  <div aria-hidden><i />{years.map((y, i) => <b key={y} style={vars({ "--i": i })} />)}</div>
                </div>
              </article>
            </div>
            {inProgress.length > 0 && <div ref={next} data-ex={ex(nextState)} className="rc-next">
              <h3 className="rc-sub">Currently working towards</h3>
              <ul>{inProgress.map((c, i) => (
                <li key={c.short} className="rc-cert" style={vars({ "--i": i })}>
                  <span className="rc-mark" aria-hidden><BookOpen size={27} strokeWidth={1.7} /></span>
                  <div><h4>{c.name} ({c.short})</h4><p>{c.issuer}</p><p className="rc-soon"><i aria-hidden />In progress</p></div>
                </li>))}</ul>
            </div>}
          </div>
        </div>
        {Gallery && open >= 0 && <Gallery photos={photos} start={open} onClose={() => setOpen(-1)} />}
      </section>
    </LazyMotion>
  );
}

function AwardCard({ a, i, onOpen }: { a: Award; i: number; onOpen: (src: string) => void }) {
  const [card, cardState] = useReveal<HTMLLIElement>("-16%"), [award, awardState] = useReveal<HTMLDivElement>("-10%");
  const { track, at, onScroll, step } = useSlides(a.photos.length);
  const many = a.photos.length > 1, delay = i * 0.14, warm = () => { loadGallery().catch(() => {}); };
  return (
    <m.li ref={card} initial={false} animate={cardState} variants={{ wait: { opacity: 0, y: 46, transition: still }, done: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 17, delay, opacity: { duration: 0.35, delay } } } }}>
      <article className="rc-card" onPointerEnter={warm} onFocus={warm}>
        <div className="rc-photo" role={many ? "group" : undefined} aria-label={many ? `${a.name} photos` : undefined}>
          <m.div className="rc-reveal" variants={{ wait: { clipPath: "inset(0% 100% 0% 0%)", transition: still }, done: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.1, delay: 0.12 + delay, ease: [0.7, 0, 0.2, 1] } } }}>
            <m.div className="rc-scale" variants={{ wait: { scale: 1.06, transition: still }, done: { scale: 1, transition: { duration: 1.7, delay: 0.12 + delay, ease: [0.2, 0.7, 0.2, 1] } } }}>
              <div ref={track} className="rc-slides" onScroll={onScroll}>
                {a.photos.map((p, n) => (
                  <button key={p.src} type="button" aria-haspopup="dialog" data-whole={p.whole || undefined} tabIndex={n === at ? undefined : -1} onClick={() => onOpen(p.src)}>
                    {p.whole && <Image src={p.src} width={p.width} height={p.height} alt="" sizes="64px" quality={60} className="rc-blur" aria-hidden />}
                    <Image src={p.src} width={p.width} height={p.height} alt={p.alt} quality={90} sizes={p.whole ? "(min-width: 768px) 24vw, 50vw" : "(min-width: 1560px) 810px, (min-width: 768px) 50vw, 112vw"} style={{ objectPosition: p.focus }} draggable={false} />
                    <span className="sr-only">. View full screen</span>
                  </button>
                ))}
              </div>
            </m.div>
          </m.div>
          <span className="rc-expand" aria-hidden><Maximize2 size={19} /></span>
          {many && <div className="rc-nav">
            <button type="button" onClick={() => step(-1)} aria-label={`Previous ${a.name} photo`}><ArrowLeft size={19} aria-hidden /></button>
            <span className="rc-dots" role="status"><span className="sr-only">Photo {at + 1} of {a.photos.length}</span>{a.photos.map((p, n) => <i key={p.src} data-on={n === at || undefined} aria-hidden />)}</span>
            <button type="button" onClick={() => step(1)} aria-label={`Next ${a.name} photo`}><ArrowRight size={19} aria-hidden /></button>
          </div>}
        </div>
        <div className="rc-body">
          <m.div ref={award} initial={false} animate={awardState}><AwardEmblem place={a.place} /></m.div>
          <h3><span>{a.name}</span> <small>{a.event}</small></h3>
          {a.challenge && <p className="rc-fact"><Target size={17} aria-hidden /><span><span className="sr-only">Challenge: </span>{a.challenge}</span></p>}
          <p className="rc-fact"><MapPin size={17} aria-hidden /><span><span className="sr-only">Location: </span>{a.location}</span></p>
          <p className="rc-text">{a.text}</p>
          <button type="button" className="rc-cta" aria-haspopup="dialog" onClick={() => onOpen(a.photos[0].src)}>{a.cta}<ArrowUpRight size={19} aria-hidden /></button>
        </div>
      </article>
    </m.li>
  );
}
