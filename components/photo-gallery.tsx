"use client";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { Photo } from "@/content/recognition";
import { useSlides } from "@/lib/slides";

/** Full-screen photos. The native dialog keeps focus inside, closes on Escape and hands focus back to the button that opened it. */
export function PhotoGallery({ photos, start, onClose }: { photos: Photo[]; start: number; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const { track, at, onScroll, show, step } = useSlides(photos.length);
  useLayoutEffect(() => { const d = box.current!; if (!d.open) d.showModal(); show(start, true); }, [show, start]);
  // Turning a phone changes the width of every slide, so stay on the same photo.
  const now = useRef(at);
  useEffect(() => { now.current = at; }, [at]);
  useEffect(() => { const keep = () => show(now.current, true); addEventListener("resize", keep); return () => removeEventListener("resize", keep); }, [show]);

  const keys = (e: React.KeyboardEvent) => {
    const to = { ArrowLeft: () => step(-1), ArrowRight: () => step(1), Home: () => show(0), End: () => show(photos.length - 1) }[e.key];
    if (to) { e.preventDefault(); to(); }
  };
  return (
    <dialog ref={box} className="rc-dialog" aria-label="Achievement photos" onClose={onClose} onKeyDown={keys}>
      <div className="rc-bar">
        <p role="status"><span className="sr-only">Photo </span>{at + 1} / {photos.length}<span className="sr-only">: {photos[at].title}</span></p>
        <button type="button" onClick={() => box.current!.close()} aria-label="Close gallery"><X size={22} aria-hidden /></button>
      </div>
      <div ref={track} className="rc-track" onScroll={onScroll} tabIndex={0} role="group" aria-label="Photos, use the arrow keys to move between them">
        {photos.map((p, i) => (
          <figure key={p.src} inert={i !== at} onClick={(e) => { if (e.target === e.currentTarget) box.current!.close(); }}>
            <Image src={p.src} width={p.width} height={p.height} alt={p.alt} quality={90} sizes={`min(100vw, ${p.width}px)`} loading="eager" draggable={false} style={{ "--w": `${p.width}px`, "--h": `${p.height}px` } as React.CSSProperties} />
            <figcaption><b>{p.title}</b><span>{p.caption}</span></figcaption>
          </figure>
        ))}
      </div>
      <button type="button" className="rc-side" data-go="prev" onClick={() => step(-1)} aria-label="Previous photo"><ArrowLeft size={22} aria-hidden /></button>
      <button type="button" className="rc-side" data-go="next" onClick={() => step(1)} aria-label="Next photo"><ArrowRight size={22} aria-hidden /></button>
    </dialog>
  );
}
