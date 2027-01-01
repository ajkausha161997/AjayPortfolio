"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

/** An Android phone whose app is put together piece by piece. Drawn finished; CSS plays the build. */
const Phone = () => (
  <svg viewBox="0 0 168 340" className="art dev-phone" aria-hidden>
    <defs>
      <linearGradient id="ph-metal" x1="0" x2="1"><stop offset="0" stopColor="#8b93a3" /><stop offset=".08" stopColor="#2b303a" /><stop offset=".5" stopColor="#454c5a" /><stop offset=".92" stopColor="#23272f" /><stop offset="1" stopColor="#9aa3b4" /></linearGradient>
      <linearGradient id="ph-screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#101a2e" /><stop offset="1" stopColor="#0a0f1a" /></linearGradient>
      <linearGradient id="ph-hero" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b82f6" /><stop offset="1" stopColor="#38bdf8" /></linearGradient>
      <linearGradient id="ph-glare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset=".38" stopColor="#fff" stopOpacity=".03" /><stop offset=".39" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <clipPath id="ph-clip"><rect x="10" y="9" width="146" height="322" rx="19" /></clipPath>
    </defs>
    <rect x="163" y="82" width="4" height="46" rx="2" fill="#525a69" /><rect x="163" y="142" width="4" height="28" rx="2" fill="#525a69" />
    <rect x="2" y="1" width="162" height="338" rx="27" fill="url(#ph-metal)" /><rect x="4.5" y="3.5" width="157" height="333" rx="24.5" fill="#050608" />
    <g clipPath="url(#ph-clip)">
      <rect x="10" y="9" width="146" height="322" fill="url(#ph-screen)" />
      <g className="ph-wire"><rect x="20" y="62" width="126" height="74" rx="12" /><rect x="20" y="146" width="59" height="52" rx="10" /><rect x="87" y="146" width="59" height="52" rx="10" />{[208, 240].map((y) => <rect key={y} x="20" y={y} width="126" height="26" rx="8" />)}<rect x="20" y="276" width="126" height="30" rx="15" /></g>
      <text x="24" y="25" className="ph-sm" style={{ textAnchor: "start" }}>9:41</text><rect x="130" y="18" width="14" height="7" rx="2" className="mut" />
      <g className="a-left" style={d(0.4)}><text x="20" y="51" className="ph-title" style={{ textAnchor: "start" }}>Hello, Android</text></g>
      <g className="a-pop" style={d(0.9)}><rect x="20" y="62" width="126" height="74" rx="12" fill="url(#ph-hero)" /><rect x="31" y="74" width="52" height="7" rx="3.5" fill="#fff" /><rect x="31" y="87" width="74" height="5" rx="2.5" fill="#fff" opacity=".6" /><rect x="31" y="108" width="38" height="17" rx="8.5" fill="#fff" /><circle cx="124" cy="112" r="28" fill="#fff" opacity=".13" /></g>
      {[20, 87].map((x, i) => <g key={x} className="a-pop" style={d(1.5 + i * 0.25)}><rect x={x} y="146" width="59" height="52" rx="10" className="raise" /><rect x={x + 9} y="155" width="16" height="16" rx="5" className={i ? "ok-fill" : "cy"} /><rect x={x + 9} y="180" width="36" height="5" rx="2.5" fill="#9fb0cf" /></g>)}
      {[208, 240].map((y, i) => <g key={y} className="a-left" style={d(2.2 + i * 0.3)}><rect x="20" y={y} width="126" height="26" rx="8" fill="#182338" /><circle cx="34" cy={y + 13} r="6" className="hi" /><rect x="47" y={y + 7} width={62 - i * 14} height="5" rx="2.5" fill="#c6d2ea" /><rect x="47" y={y + 15} width={40 + i * 10} height="4" rx="2" className="mut" /></g>)}
      <g className="a-pop" style={d(3)}><rect x="20" y="276" width="126" height="30" rx="15" className="hi" /><text x="83" y="295.5" className="ph-btn">Run app</text></g>
      <rect x="61" y="318" width="44" height="3.5" rx="1.75" fill="#dfe6f5" opacity=".75" />
      <path d="M10 9H156V331H10Z" fill="url(#ph-glare)" />
    </g>
    <circle cx="83" cy="20" r="4.5" fill="#000" /><circle cx="83" cy="20" r="1.8" fill="#1d3358" />
  </svg>
);

/**
 * Real footage of a developer at work, with the app taking shape on the phone in front of it.
 * The film loads only after its role has stayed open for a moment, never on data-saving connections
 * or with reduced motion, and plays only while it is on screen.
 */
export function DevScene({ active }: { active: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!active || load || net?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setLoad(true), 1200);
    return () => clearTimeout(t);
  }, [active, load]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let visible = false;
    const sync = () => {
      if (active && visible && !document.documentElement.hasAttribute("data-paused")) el.play().catch(() => {}); // refused autoplay leaves the photo
      else el.pause();
    };
    const seen = new IntersectionObserver((es) => { const e = es.at(-1)!; visible = e.isIntersecting; sync(); });
    const paused = new MutationObserver(sync);
    seen.observe(el); paused.observe(document.documentElement, { attributeFilter: ["data-paused"] });
    return () => { seen.disconnect(); paused.disconnect(); el.pause(); };
  }, [active, load]);

  return (
    <div className="dev" aria-hidden>
      <div className="dev-film">
        <Image src="/video/dev-poster.jpg" alt="" fill sizes="(max-width: 1023px) 90vw, 400px" quality={75} className="object-cover" />
        {load && (
          <video ref={video} muted loop playsInline disablePictureInPicture tabIndex={-1} preload="auto" onPlaying={() => setPlaying(true)} className={playing ? "opacity-100" : "opacity-0"}>
            <source src="/video/dev-v1.webm" type="video/webm" /><source src="/video/dev-v1.mp4" type="video/mp4" />
          </video>
        )}
      </div>
      <Phone />
    </div>
  );
}
