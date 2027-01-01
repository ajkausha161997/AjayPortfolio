import { useEffect, type RefObject } from "react";

/**
 * Laying out a large section at once would block phones while the page loads, so each `data-later` block inside `root`
 * gets its own idle moment. The CSS is in app/globals.css, and the script in app/layout.tsx switches it off for jumps.
 */
export function useIdleLayout(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const queue = [...root.current!.querySelectorAll<HTMLElement>("[data-later]")], idle = typeof requestIdleCallback === "function";
    let id = 0;
    const show = () => { queue.shift()?.removeAttribute("data-later"); if (queue.length) ask(); };
    const ask = () => { id = idle ? requestIdleCallback(show, { timeout: 1500 }) : window.setTimeout(show, 60); };
    if (document.readyState === "complete") ask(); else addEventListener("load", ask, { once: true });
    return () => { removeEventListener("load", ask); if (idle) cancelIdleCallback(id); else clearTimeout(id); };
  }, [root]);
}
