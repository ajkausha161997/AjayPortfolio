"use client";
import { Pause, Play } from "lucide-react";
import { useSyncExternalStore } from "react";

const root = () => document.documentElement;
const subscribe = (fn: () => void) => { const o = new MutationObserver(fn); o.observe(root(), { attributeFilter: ["data-paused"] }); return () => o.disconnect(); };

/** True while the visitor has paused the page's looping animation. */
export const usePaused = () => useSyncExternalStore(subscribe, () => root().hasAttribute("data-paused"), () => false);

/** One switch for every looping animation on the page (WCAG 2.2.2), wherever it appears. */
export function MotionToggle() {
  const paused = usePaused();
  return (
    <button type="button" onClick={() => root().toggleAttribute("data-paused", !paused)} className="btn btn-icon motion-reduce:hidden" aria-label={paused ? "Play animations" : "Pause animations"}>
      {paused ? <Play size={17} aria-hidden /> : <Pause size={17} aria-hidden />}
    </button>
  );
}
