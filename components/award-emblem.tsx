"use client";
import { m } from "motion/react";
import { useId } from "react";

const spring = (delay: number, stiffness = 210, damping = 13) => ({ type: "spring", stiffness, damping, delay }) as const;
const still = { duration: 0 };
/** Leaves along the left branch, from the foot of the trophy up. The right branch mirrors them. */
const leaves = Array.from({ length: 7 }, (_, i) => {
  const a = 112 + i * 18, r = (a * Math.PI) / 180, out = i % 2 ? 1 : -1;
  return { x: +(60 + Math.cos(r) * (43 + out * 3.4)).toFixed(2), y: +(60 + Math.sin(r) * (43 + out * 3.4)).toFixed(2), turn: a + 90 - out * 24 };
});
const sparks = [[22, 20, 7], [99, 27, 9], [104, 76, 6], [60, 7, 6], [14, 66, 5]];

const pop = { wait: { scale: 0.3, opacity: 0, transition: still }, done: { scale: 1, opacity: 1, transition: { ...spring(0.05, 180, 15), opacity: { duration: 0.2, delay: 0.05 } } } };
const trophy = { wait: { y: 34, scale: 0.4, rotate: -16, opacity: 0, transition: still }, done: { y: 0, scale: 1, rotate: 0, opacity: 1, transition: { ...spring(0.28), opacity: { duration: 0.15, delay: 0.28 } } } };
const badge = { wait: { scale: 0.4, x: -26, opacity: 0, transition: still }, done: { scale: 1, x: 0, opacity: 1, transition: { ...spring(0.75, 300, 12), opacity: { duration: 0.15, delay: 0.75 } } } };
const sweep = { wait: { x: "-130%", transition: still }, done: { x: "330%", transition: { duration: 0.95, delay: 1.25, ease: "easeInOut" as const } } };

/** Gold trophy in a laurel wreath beside the placing. Follows the nearest `animate` of "wait" or "done", and ends at rest. */
export function AwardEmblem({ place }: { place: string }) {
  const id = useId(), gold = `url(#${id}g)`, branch = (
    <>
      <m.path d="M57 103.5A43.5 43.5 0 0 1 24 35.5" fill="none" stroke="#b8892b" strokeWidth="1.4" strokeLinecap="round" variants={{ wait: { pathLength: 0, opacity: 0, transition: still }, done: { pathLength: 1, opacity: 1, transition: { duration: 0.7, delay: 0.45, ease: "easeOut" } } }} />
      {leaves.map((l, i) => <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.turn})`}>
        <m.path d="M-7.500 0Q0-6.400 7.500 0Q0 6.400-7.500 0Z" fill={gold} variants={{ wait: { scale: 0, transition: still }, done: { scale: 1, transition: spring(0.5 + i * 0.07, 260, 14) } }} />
      </g>)}
    </>
  );
  return (
    <div className="rc-award">
      <m.svg viewBox="0 0 120 120" className="rc-emblem" aria-hidden variants={pop}>
        <defs>
          <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2=".25"><stop offset="0" stopColor="#9a6a14" /><stop offset=".28" stopColor="#f6d97c" /><stop offset=".5" stopColor="#d4a437" /><stop offset=".7" stopColor="#fdf0bd" /><stop offset="1" stopColor="#a87519" /></linearGradient>
          <radialGradient id={`${id}d`} cx=".4" cy=".3" r=".8"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#f7efd9" /></radialGradient>
        </defs>
        <circle cx="60" cy="60" r="57" fill={`url(#${id}d)`} stroke={gold} strokeWidth="2.500" />
        <g>{branch}</g><g transform="matrix(-1 0 0 1 120 0)">{branch}</g>
        <m.g variants={trophy}>
          <path d="M44 37.500H36.500C36.500 48 40.500 54 48 55.500M76 37.500H83.500C83.500 48 79.500 54 72 55.500" fill="none" stroke={gold} strokeWidth="3.400" strokeLinecap="round" />
          <path d="M43 31H77V42C77 55 70.500 62.500 60 65C49.500 62.500 43 55 43 42Z" fill={gold} /><path d="M41.500 29.500H78.500V33.500H41.500Z" fill={gold} stroke="#8f6213" strokeWidth=".5" />
          <path d="M57 64H63L64.500 74H55.500Z" fill={gold} /><path d="M50 74H70V78.500H50Z" fill={gold} /><path d="M46.500 78.500H73.500V85H46.500Z" fill="#6d4a10" /><path d="M54 80.700H66V82.800H54Z" fill="#f6d97c" />
          <path d="M60 38L62.400 43.100L68 43.800L63.900 47.600L65 53.100L60 50.400L55 53.100L56.100 47.600L52 43.800L57.600 43.100Z" fill="#7a5210" />
          <path d="M47.500 36.500C47.500 47 49.500 53 53 57" fill="none" stroke="#fffbe8" strokeWidth="1.700" strokeLinecap="round" opacity=".85" />
        </m.g>
        {sparks.map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y})`}>
          <m.path d={`M0-${r}Q${r * 0.14}-${r * 0.14} ${r} 0Q${r * 0.14} ${r * 0.14} 0 ${r}Q-${r * 0.14} ${r * 0.14}-${r} 0Q-${r * 0.14}-${r * 0.14} 0-${r}Z`} fill="#e0a920" initial={false}
            variants={{ wait: { scale: 0, opacity: 0, transition: still }, done: { scale: [0, 1, 0], opacity: [0, 1, 0], rotate: [0, 45, 90], transition: { duration: 0.75, delay: 0.7 + i * 0.13 } } }} />
        </g>)}
      </m.svg>
      <m.p className="rc-place" variants={badge}>{place}<m.i aria-hidden variants={sweep} /></m.p>
    </div>
  );
}
