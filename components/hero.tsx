"use client";
import Image from "next/image";
import { ArrowUpRight, Briefcase, CodeXml, Download, Mail, ShieldCheck } from "lucide-react";
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Globe } from "@/components/globe";
import { HeroVideo } from "@/components/hero-video";
import { Magnetic } from "@/components/motion";
import { MotionToggle, usePaused } from "@/components/motion-toggle";
import { countTo } from "@/lib/count";
import { displayFonts } from "@/lib/fonts";
import type { heroStats, profile as content } from "@/content/portfolio";

const SPRING = { type: "spring", stiffness: 200, damping: 20, mass: 0.8 } as const;
const statIcon = { years: Briefcase, shield: ShieldCheck, code: CodeXml };
/** Turns **words** in the content file into emphasis. */
const rich = (t: string) => t.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
const at = (s: number) => ({ "--at": `${s.toFixed(2)}s` }) as React.CSSProperties;

/**
 * The entrance is pure CSS (see "Hero" in globals.css), so it starts with the first paint instead of waiting
 * for JavaScript, and everything is simply there when reduced motion is set. `--at` is each item's start time.
 */
export function Hero({ profile, stats, icons }: { profile: typeof content; stats: typeof heroStats; icons: Record<string, string> }) {
  const root = useRef<HTMLElement>(null);
  const calm = useReducedMotion();
  const paused = usePaused();
  const [one, two] = profile.headline;

  // Count up as the strip fades in. If it is already showing (slow connection), leave the real figures alone.
  useEffect(() => {
    const strip = root.current!.querySelector<HTMLElement>(".h-stats")!;
    if (getComputedStyle(strip).opacity !== "0") return;
    const numbers = [...strip.querySelectorAll<HTMLElement>("[data-number]")], undo: (() => void)[] = [];
    numbers.forEach((n) => { n.textContent = "0"; });
    const start = (e: AnimationEvent) => {
      if (e.target !== strip) return;
      strip.removeEventListener("animationstart", start);
      numbers.forEach((n) => undo.push(countTo(n, n.dataset.number!, 1300, () => n.animate({ transform: ["none", "translateY(-5px) scale(1.06)", "translateY(1px)", "none"] }, { duration: 460, easing: "ease-out" }))));
    };
    strip.addEventListener("animationstart", start);
    return () => { strip.removeEventListener("animationstart", start); undo.forEach((f) => f()); numbers.forEach((n) => { n.textContent = n.dataset.number!; }); };
  }, []);

  // Pointer position as CSS variables: the film and the globe read them at different strengths.
  const aim = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || calm || paused) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    e.currentTarget.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const word = (w: string, i: number, blue = false) => (
    <span key={w}><span className="h-mask"><span className={blue ? "h-word h-blue" : "h-word"} style={at(0.8 + i * 0.1)}>{w}</span></span>{" "}</span>
  );

  return (
    <section ref={root} aria-labelledby="hero-title" className={`scene hero ${displayFonts}`} onPointerMove={aim}>
      <HeroVideo />
      <div className="wrap h-main">
        <div className="h-copy">
          <div className="h-id">
            <div className="h-photo" style={at(0.2)}><span><Image src={profile.photo} alt={`Portrait of ${profile.name}`} width={120} height={120} sizes="120px" quality={90} priority /></span></div>
            <div className="min-w-0">
              <p className="h-name" style={at(0.4)}>{profile.name}</p>
              <div className="h-role" style={at(0.6)}><Roles items={profile.rotating} still={!!calm || paused} /></div>
            </div>
          </div>

          <h1 id="hero-title" className="h-title">
            <span className="h-line">{one.split(" ").map((w, i) => word(w, i))}</span>
            <span className="h-line">{two.split(" ").map((w, i) => word(w, i + 2, true))}</span>
          </h1>

          <div className="h-text">{profile.intro.map((p, i) => <p key={p} style={at(1.3 + i * 0.1)}>{rich(p)}</p>)}</div>

          <div className="h-actions">
            <div className="h-cta">
              <span className="h-pop" style={at(1.5)}><Magnetic><a href={profile.resume} download className="h-btn h-btn-hi"><Download size={19} aria-hidden className="down" />Download Resume</a></Magnetic></span>
              <span className="h-pop" style={at(1.6)}><Magnetic><a href="#experience" className="h-btn"><Briefcase size={19} aria-hidden />Explore Experience</a></Magnetic></span>
              <span className="h-pop" style={at(1.7)}><Magnetic><a href="#contact" className="h-btn"><ArrowUpRight size={19} aria-hidden className="out" />Let’s Connect</a></Magnetic></span>
            </div>
            <ul className="h-social" aria-label="Profiles and email">
              {profile.links.map((l, i) => { const slug = l.label.toLowerCase(); return icons[slug] && (
                <li key={l.href} className="h-pop" style={at(1.7 + i * 0.1)}><Magnetic><a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`Connect on ${l.label} (opens in a new tab)`} className="h-soc" data-brand={slug}>
                  <svg viewBox="0 0 24 24" aria-hidden fill="currentColor"><path d={icons[slug]} /></svg><span className="h-tip" aria-hidden>Connect on {l.label}</span>
                </a></Magnetic></li>
              ); })}
              <li className="h-pop" style={at(1.7 + profile.links.length * 0.1)}><Magnetic><a href={`mailto:${profile.email}`} aria-label={`Email ${profile.name}`} className="h-soc"><Mail strokeWidth={1.8} aria-hidden /><span className="h-tip" aria-hidden>Send an email</span></a></Magnetic></li>
            </ul>
          </div>

          <ul className="h-stats" style={at(1.9)} aria-label="Career highlights">
            {stats.map((s) => { const Icon = statIcon[s.icon]; return (
              <li key={s.label}>
                <span className="sr-only">{s.value} {s.unit} {s.label}</span>
                <p aria-hidden className="h-num"><span className="h-count"><span className="invisible">{s.value}</span><span data-number={s.value}>{s.value}</span></span>{s.unit && <small>{s.unit}</small>}</p>
                <p aria-hidden className="h-label"><Icon size={14} strokeWidth={1.8} />{s.label}</p>
              </li>
            ); })}
          </ul>
        </div>
        <div className="h-globe"><Globe /></div>
      </div>

      <div className="wrap h-foot" style={at(2.5)}>
        <a href="#about" className="h-scroll"><span className="h-mouse" aria-hidden><i /></span>Scroll to explore</a>
        <MotionToggle />
      </div>
    </section>
  );
}

/** One designation at a time, sliding up whole. Screen readers get the full list once. */
function Roles({ items, still }: { items: string[]; still: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still) return;
    const t = setInterval(() => { if (!document.hidden) setI((v) => (v + 1) % items.length); }, 3200);
    return () => clearInterval(t);
  }, [still, items.length]);
  return (
    <LazyMotion features={domAnimation} strict>
      <p className="sr-only">{items.join(", ")}</p>
      <p aria-hidden className="h-roles"><AnimatePresence initial={false}>
        <m.span key={i} initial={{ y: "105%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-105%", opacity: 0, transition: { duration: 0.28, ease: "easeIn" } }} transition={SPRING}>{items[i]}</m.span>
      </AnimatePresence></p>
    </LazyMotion>
  );
}
