import { useCallback, useEffect, useRef, useState } from "react";

/** A row of photos that scrolls sideways and snaps, so swiping is the browser's own. `at` is the photo in view. */
export function useSlides(count: number) {
  const track = useRef<HTMLDivElement>(null), goal = useRef(0), rest = useRef(0);
  const [at, setAt] = useState(0);
  useEffect(() => () => clearTimeout(rest.current), []);
  const onScroll = useCallback(() => {
    const t = track.current!, now = Math.round(t.scrollLeft / Math.max(1, t.clientWidth));
    setAt(now);
    clearTimeout(rest.current);
    rest.current = window.setTimeout(() => { goal.current = now; }, 140); // a swipe ended here, so count from this photo
  }, []);
  /** Goes to photo `to`, wrapping round at both ends. */
  const show = useCallback((to: number, jump = false) => {
    const t = track.current!;
    clearTimeout(rest.current); // left over from the last move, it would undo this one
    goal.current = (to + count) % count;
    t.scrollTo({ left: goal.current * t.clientWidth, behavior: jump || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [count]);
  const step = useCallback((by: number) => show(goal.current + by), [show]);
  return { track, at, onScroll, show, step };
}
