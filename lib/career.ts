const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const split = (ym: string) => ym.split("-").map(Number);
const label = (ym: string) => { const [y, m] = split(ym); return `${months[m - 1]} ${y}`; };

export const period = (start: string, end?: string) => `${label(start)} – ${end ? label(end) : "Present"}`;

/** Counts both the first and last month, as LinkedIn does. */
export function duration(start: string, end: string) {
  const [a, b] = split(start), [c, d] = split(end), n = (c - a) * 12 + d - b + 1, y = Math.floor(n / 12), m = n % 12;
  return [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo${m > 1 ? "s" : ""}`].filter(Boolean).join(" ");
}

export type Point = { x: number; y: number };
/**
 * The ball in flight, for k from 0 to 1. Sideways: a true parabola, constant speed across and gravity down.
 * Downwards: a small jump up, then a fall that gains speed. Upwards: the same, reversed.
 */
export function flight(a: Point, b: Point, k: number, height: number, vertical: boolean): Point {
  const lift = 4 * height * k * (1 - k);
  if (!vertical) return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - lift };
  const fall = b.y >= a.y ? k * k : 1 - (1 - k) ** 2;
  return { x: a.x + (b.x - a.x) * k + Math.sin(Math.PI * k) * 9, y: a.y + (b.y - a.y) * fall - lift };
}
