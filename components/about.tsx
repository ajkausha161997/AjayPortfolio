"use client";
import Image from "next/image";
import { ArrowDownToLine, ArrowUpRight, Blocks, Briefcase, Cloud, CodeXml, Crosshair, ShieldCheck, Trophy, Workflow } from "lucide-react";
import { LazyMotion, animate, domAnimation, m, stagger, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { AboutBackdrop } from "@/components/about-backdrop";
import { Magnetic } from "@/components/motion";
import { MotionToggle, usePaused } from "@/components/motion-toggle";
import { countTo } from "@/lib/count";
import type { about as content } from "@/content/portfolio";

const SPRING = { type: "spring", stiffness: 200, damping: 16, mass: 0.8 } as const;
const STAGGER = 0.12, COUNT = 1700; // seconds between cards, ms to count up
const badgeIcon = { app: ShieldCheck, offensive: Crosshair, pipeline: Workflow, code: CodeXml, cloud: Cloud, architecture: Blocks };
const cardIcon = { years: Briefcase, shield: ShieldCheck, code: CodeXml, trophy: Trophy };
const SHOWN = 4; // badges visible at once

/** Turns **words** in the content file into highlighted key phrases. */
const rich = (t: string) => t.split("**").map((part, i) => (i % 2 ? <strong key={i} className="ab-key">{part}</strong> : part));

export function About({ about, name, resume, linkedin }: { about: typeof content; name: string; resume: string; linkedin: string }) {
  const root = useRef<HTMLElement>(null);
  const calm = useReducedMotion();
  const paused = usePaused();
  const [live, setLive] = useState(false);
  const [first, setFirst] = useState(0); // which badge the visible run starts from
  const [all, setAll] = useState(false); // reduced motion: no taking turns, so show every badge
  const hold = useRef(false);
  useEffect(() => setAll(!!calm), [calm]);

  // Entrance, once per page load. Each group waits for its place in the sequence and for the visitor to reach it.
  useEffect(() => {
    const el = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-paused") || el.getBoundingClientRect().bottom < 0) return;
    const $ = (q: string) => [...el.querySelectorAll<HTMLElement>(q)];
    const timers: ReturnType<typeof setTimeout>[] = [], undo: (() => void)[] = [];
    const later = (s: number, fn: () => void) => { timers.push(setTimeout(fn, s * 1000)); };
    const numbers = $("[data-number]");
    const groups: Record<string, [at: number, run: (d: number) => void]> = {
      portrait: [0.2, (d) => {
        animate($("[data-photo]"), { clipPath: ["inset(100% -20% 0% -20%)", "inset(-10% -20% 0% -20%)"] }, { duration: 1.15, delay: d, ease: [0.2, 0.8, 0.2, 1] });
        animate($("[data-photo] img"), { scale: [1.08, 1] }, { duration: 1.6, delay: d, ease: [0.2, 0.8, 0.2, 1] });
        animate($("[data-halo]"), { opacity: [0, 1], scale: [0.86, 1] }, { duration: 1.5, delay: d + 0.2, ease: "easeOut" });
        $("[data-scan]").forEach((n) => n.animate({ transform: ["translateY(-100%)", "translateY(0)"], opacity: [0, 1, 1, 0] }, { duration: 1900, delay: d * 1000 + 450, easing: "cubic-bezier(.4,0,.4,1)" }));
        animate($("[data-pop]"), { opacity: [0, 1], scale: [0.5, 1], y: [34, 0] }, { ...SPRING, delay: stagger(STAGGER, { startDelay: d + 0.6 }) });
      }],
      headline: [0.5, (d) => {
        animate($("[data-label]"), { opacity: [0, 1], x: [-14, 0] }, { duration: 0.5, delay: d });
        animate($("[data-word]"), { opacity: [0, 1], y: [44, 0] }, { ...SPRING, delay: stagger(0.08, { startDelay: d }) });
        animate($("[data-line]"), { scaleX: [0, 1] }, { duration: 0.8, delay: d + 0.65, ease: [0.2, 0.8, 0.2, 1] });
      }],
      bio: [1, (d) => { animate($("[data-para]"), { opacity: [0, 1], y: [22, 0] }, { duration: 0.6, delay: stagger(0.13, { startDelay: d }), ease: "easeOut" }); }],
      cards: [1.3, (d) => {
        animate($("[data-card]"), { opacity: [0, 1], y: [80, 0] }, { ...SPRING, delay: stagger(STAGGER, { startDelay: d }) });
        $("[data-sweep]").forEach((n, i) => n.animate({ transform: ["translateX(-120%)", "translateX(320%)"] }, { duration: 1000, delay: (d + 0.5 + i * STAGGER) * 1000, easing: "ease-in-out" }));
        $("[data-icon]").forEach((n, i) => animate(n, { y: [-16, 0], scale: [0.7, 1] }, { ...SPRING, damping: 9, delay: d + 0.35 + i * STAGGER }));
        numbers.forEach((n, i) => later(d + 0.2 + i * STAGGER, () => {
          const settle = () => animate(n, { scale: [1, 1.12, 1] }, { duration: 0.45, ease: "easeOut" });
          if (/^1st$/.test(n.dataset.number!)) { n.textContent = n.dataset.number!; animate(n, { opacity: [0, 1], scale: [0.3, 1] }, { ...SPRING, damping: 10 }); }
          else undo.push(countTo(n, n.dataset.number!, COUNT, settle));
        }));
        later(d + 1.5, () => { // 2.8 s: the trophy gets its moment
          animate($("[data-gold] [data-icon]"), { rotate: [0, -16, 13, -8, 5, 0], scale: [1, 1.25, 1.2, 1.1, 1] }, { duration: 0.9 });
          $("[data-gold] [data-glow]").forEach((n) => n.animate({ opacity: [0, 1, 0] }, { duration: 1500, easing: "ease-out" }));
          $("[data-gold] [data-spark]").forEach((n, i) => { const a = (i / 10) * Math.PI * 2 + 0.3, r = 34 + (i % 3) * 13; n.animate({ transform: ["translate(0,0) scale(1)", `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(.2)`], opacity: [1, 0] }, { duration: 850, easing: "cubic-bezier(.1,.7,.3,1)" }); });
        });
      }],
      cta: [3.2, (d) => { animate($("[data-cta]"), { y: [0, -9, 0], scale: [1, 1.03, 1] }, { duration: 0.55, ease: "easeInOut", delay: stagger(0.1, { startDelay: d }) }); }], // readable from the start: they only move
    };
    const boxes = $("[data-group]");
    boxes.forEach((b) => b.toggleAttribute("data-wait", true));
    numbers.forEach((n) => { n.textContent = "0"; });
    let t0 = 0;
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      seen.unobserve(e.target);
      t0 ||= performance.now();
      const [at, run] = groups[(e.target as HTMLElement).dataset.group!];
      e.target.removeAttribute("data-wait");
      run(Math.max(0, at - (performance.now() - t0) / 1000));
    }), { rootMargin: "0px 0px -12% 0px" });
    boxes.forEach((b) => seen.observe(b));
    return () => {
      seen.disconnect(); timers.forEach(clearTimeout); undo.forEach((f) => f());
      boxes.forEach((b) => b.removeAttribute("data-wait")); numbers.forEach((n) => { n.textContent = n.dataset.number!; });
    };
  }, []);

  // Looping effects run only on screen.
  useEffect(() => {
    const seen = new IntersectionObserver((es) => setLive(es.at(-1)!.isIntersecting));
    seen.observe(root.current!);
    return () => seen.disconnect();
  }, []);

  // Badges take turns, so the portrait never gets crowded.
  const looping = live && !paused && !calm;
  useEffect(() => {
    if (!looping) return;
    const t = setInterval(() => { if (!hold.current) setFirst((f) => (f + 1) % about.badges.length); }, 4200);
    return () => clearInterval(t);
  }, [looping, about.badges.length]);

  // Pointer position as CSS variables. Layers read them at different strengths, so nothing re-renders.
  const aim = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || calm) return;
    const el = root.current!, r = el.getBoundingClientRect(), s = el.querySelector(".ab-stage")!.getBoundingClientRect();
    const set = (k: string, v: string) => el.style.setProperty(k, v), clamp = (v: number) => Math.max(-1, Math.min(1, v));
    set("--mx", `${e.clientX - r.left}px`); set("--my", `${e.clientY - r.top}px`);
    set("--sx", `${e.clientX - s.left}px`); set("--sy", `${e.clientY - s.top}px`);
    set("--px", clamp(((e.clientX - s.left) / s.width) * 2 - 1).toFixed(3)); set("--py", clamp(((e.clientY - s.top) / s.height) * 2 - 1).toFixed(3));
  };
  const visible = (i: number) => all || (i - first + about.badges.length) % about.badges.length < SHOWN;

  return (
    <LazyMotion features={domAnimation} strict>
      <section ref={root} id="about" aria-labelledby="about-title" className="paper about" data-live={live || undefined} onPointerMove={aim}>
        <div className="ab-grid" aria-hidden />
        <div className="ab-stage-bg" aria-hidden />
        <AboutBackdrop />
        <div className="ab-light" aria-hidden />
        <div className="ab-split">
          <div className="ab-stage scene" data-group="portrait">
            <div className="ab-pin">
              <div className="ab-depth ab-back" aria-hidden><Halo /></div>
              <div className="ab-depth ab-mid"><div className="ab-photo" data-photo>
                <Image src={about.portrait.src} width={about.portrait.width} height={about.portrait.height} alt={`${name}, smiling, in a dark blazer with hands clasped`} sizes="(min-width: 1024px) 560px, (min-width: 640px) 440px, 88vw" quality={90} />
              </div></div>
              <div className="ab-scan" data-scan aria-hidden />
              <div className="ab-spot" aria-hidden />
              <div className="ab-frame" aria-hidden><i /></div>
              <ul className="ab-depth ab-front" aria-label="Areas of expertise" onPointerEnter={() => { hold.current = true; }} onPointerLeave={() => { hold.current = false; }}>
                {about.badges.map((b, i) => { const Icon = badgeIcon[b.icon]; return (
                  <li key={b.name} className="ab-badge" data-on={visible(i) || undefined} style={{ "--i": i } as React.CSSProperties}>
                    <span className="inline-block" data-pop><Magnetic><span className="ab-chip"><Icon size={17} aria-hidden />{b.name}</span></Magnetic></span>
                  </li>
                ); })}
              </ul>
              <div className="ab-toggle"><MotionToggle /></div>
            </div>
          </div>

          <div className="ab-copy">
            <div data-group="headline">
              <p className="ab-label" data-label><span>{about.label}</span></p>
              <h2 id="about-title" className="ab-title">
                {about.heading.split(" ").map((w, i) => <span key={i}><span className="inline-block" data-word>{w}</span>{" "}</span>)}
                <span className="ab-mark">{about.headingMark.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className="ab-blue" data-word>{w}</span></span>)}<i data-line aria-hidden /></span>
              </h2>
            </div>
            <div className="ab-bio" data-group="bio">{about.paragraphs.map((p) => <p key={p} data-para>{rich(p)}</p>)}</div>
            <ul className="ab-cards" data-group="cards">
              {about.stats.map((s) => { const Icon = cardIcon[s.icon]; const gold = s.icon === "trophy"; return (
                <li key={s.label} data-card data-gold={gold || undefined}>
                  <m.div className="ab-card" whileHover={calm ? undefined : { y: -8, scale: 1.03 }} transition={SPRING}>
                    <div className="ab-face">
                      <span className="ab-icon" aria-hidden><span className="block" data-icon><Icon size={22} strokeWidth={1.8} /></span>{gold && Array.from({ length: 10 }, (_, i) => <i key={i} data-spark />)}</span>
                      <p><span className="sr-only">{s.value} </span><span className="ab-num" data-number={s.value} aria-hidden>{s.value}</span><span className="ab-what">{s.label}</span>{s.note && <span className="ab-note"> {s.note}</span>}</p>
                      <span className="ab-sweep" data-sweep aria-hidden />{gold && <span className="ab-glow" data-glow aria-hidden />}
                    </div>
                  </m.div>
                </li>
              ); })}
            </ul>
            <div className="ab-cta" data-group="cta">
              <span data-cta><Magnetic><a href={resume} download className="btn btn-hi ab-btn">Download resume<ArrowDownToLine size={18} aria-hidden className="ab-down" /></a></Magnetic></span>
              <span data-cta><Magnetic><a href={linkedin} target="_blank" rel="noopener noreferrer" className="btn ab-btn">Connect on LinkedIn<ArrowUpRight size={18} aria-hidden className="ab-out" /></a></Magnetic></span>
            </div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}

/** Network pattern behind the portrait: two slow rings and the links between them. */
function Halo() {
  const at = (r: number, a: number) => [300 + r * Math.cos((a * Math.PI) / 180), 300 + r * Math.sin((a * Math.PI) / 180)].map((v) => v.toFixed(1));
  const outer = Array.from({ length: 12 }, (_, i) => at(272, i * 30 + 9)), inner = Array.from({ length: 8 }, (_, i) => at(188, i * 45));
  return (
    <div data-halo className="ab-halo"><svg viewBox="0 0 600 600">
      <circle cx="300" cy="300" r="230" className="ring dash" />
      <g className="turn"><circle cx="300" cy="300" r="272" className="ring" />{outer.map(([x, y], i) => <g key={i}><path d={`M${x} ${y}L${inner[Math.floor(i / 1.5) % 8].join(" ")}`} className="link" /><circle cx={x} cy={y} r={i % 3 ? 2.6 : 4.4} className="dot" /></g>)}</g>
      <g className="turn back"><circle cx="300" cy="300" r="188" className="ring" />{inner.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.2} className="dot" />)}</g>
    </svg></div>
  );
}
