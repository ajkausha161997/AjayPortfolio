"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Connection = { saveData?: boolean; effectiveType?: string };

/**
 * Full-bleed background film. The poster is always there first. The film is only fetched once the page
 * has loaded, and never on phones, slow or data-saving connections, or when reduced motion is set.
 */
export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [size, setSize] = useState<720 | 1080 | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const net = (navigator as Navigator & { connection?: Connection }).connection;
    const allowed = matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches
      && !net?.saveData && (!net?.effectiveType || net.effectiveType === "4g");
    if (!allowed) return;
    let timer: ReturnType<typeof setTimeout>;
    const start = () => { timer = setTimeout(() => setSize(innerWidth >= 1200 ? 1080 : 720), 300); };
    if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
    return () => { clearTimeout(timer); removeEventListener("load", start); };
  }, []);

  // Plays only while on screen, and obeys the page's pause button.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let visible = true;
    const sync = () => {
      if (visible && !document.documentElement.hasAttribute("data-paused")) el.play().catch(() => {}); // refused autoplay leaves the poster
      else el.pause();
    };
    const seen = new IntersectionObserver((es) => { const e = es.at(-1)!; visible = e.isIntersecting; sync(); });
    const paused = new MutationObserver(sync);
    seen.observe(el); paused.observe(document.documentElement, { attributeFilter: ["data-paused"] });
    return () => { seen.disconnect(); paused.disconnect(); };
  }, [size]);

  return (
    <div aria-hidden className="film">
      <div className="film-tilt"><div className="film-media">
        <Image src="/video/hero-poster.jpg" alt="" fill sizes="100vw" quality={60} loading="eager" fetchPriority="high" className="object-cover" />
        {size && (
          <video ref={video} muted loop playsInline autoPlay disablePictureInPicture tabIndex={-1} preload="auto" onPlaying={() => setPlaying(true)} className={playing ? "opacity-100" : "opacity-0"}>
            <source src={`/video/hero-${size}-v1.webm`} type="video/webm" />
            <source src={`/video/hero-${size}-v1.mp4`} type="video/mp4" />
          </video>
        )}
      </div></div>
      <div className="film-light" />
    </div>
  );
}
