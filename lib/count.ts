/** Splits "1,000+" into the number to count to and the text after it. */
export function parseCount(value: string) {
  const [, digits = "0", tail = ""] = /^([\d,]+)(.*)$/.exec(value) ?? [];
  return { n: Number(digits.replaceAll(",", "")), tail };
}
/** What the counter shows at progress 0 to 1. Always ends on exactly the given value. */
export function countAt(value: string, p: number) {
  const { n, tail } = parseCount(value);
  return p >= 1 ? value : Math.floor(n * (1 - (1 - p) ** 4)).toLocaleString("en-US") + (n && p > 0.9 ? tail : "");
}
/** Counts an element up to its value. Returns a cleanup that leaves the final value in place. */
export function countTo(el: HTMLElement, value: string, ms: number, done: () => void) {
  const t0 = performance.now();
  let raf = requestAnimationFrame(function step(t) {
    const p = Math.min(Math.max((t - t0) / ms, 0), 1);
    el.textContent = countAt(value, p);
    if (p < 1) raf = requestAnimationFrame(step); else done();
  });
  return () => { cancelAnimationFrame(raf); el.textContent = value; };
}
