import type { CSSProperties, ReactNode } from "react";

/**
 * Four small vector scenes. The first career stage uses film instead: see dev-scene.tsx. Each is drawn in its finished state and animated by CSS
 * only while its role is on show, so a still version (reduced motion, paused) is always complete.
 */
const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
const Frame = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 360 210" className="art" aria-hidden>{children}</svg>;
const Tick = ({ x, y, at, r = 9 }: { x: number; y: number; at: number; r?: number }) => (
  <g className="a-pop" style={d(at)}><circle cx={x} cy={y} r={r} className="ok-fill" /><path d={`M${x - r * 0.42} ${y}l${r * 0.32} ${r * 0.34} ${r * 0.56}-${r * 0.68}`} className="tick" /></g>
);
const Shield = ({ x, y, k = 1, at }: { x: number; y: number; k?: number; at: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><g className="a-pop" style={d(at)}><path d="M0-30 25-20V2C25 18 13 28 0 34-13 28-25 18-25 2V-20Z" className="shield" /><path d="M-10 1l7 8 14-17" className="tick" style={{ strokeWidth: 4 }} /></g></g>
);

const scan = (
  <Frame>
    <rect x="20" y="16" width="250" height="178" rx="12" className="panel" /><path d="M20 42H270" className="wire" />
    {[20 + 14, 20 + 26, 20 + 38].map((x) => <circle key={x} cx={x} cy="29" r="3.5" className="mut" />)}
    {[[40, 92], [54, 128], [54, 76], [68, 104], [54, 140], [40, 58]].map(([x, w], i) => <g key={i}><rect x={x} y={56 + i * 22} width={w} height="8" rx="4" className={i % 3 ? "raise" : "hi"} /><Tick x={246} y={60 + i * 22} at={0.6 + i * 0.42} r={7} /></g>)}
    <g className="a-scan"><rect x="21" y="46" width="248" height="26" className="beam" /><path d="M21 72H269" className="line-cy" /></g>
    <Shield x={304} y={112} k={1.25} at={3} />
  </Frame>
);
const N: [string, number, number][] = [["Web", 56, 48], ["Mobile", 56, 162], ["API", 180, 105], ["Service", 304, 48], ["Data", 304, 162]];
const nodesArt = (
  <Frame>
    <path d="M56 48 180 105 304 48M56 162 180 105 304 162M304 48V162" className="wire" />
    <path d="M56 48 180 105 304 162" className="line-hi a-flow" />
    {N.map(([t, x, y], i) => <g key={t}><rect x={x - 36} y={y - 19} width="72" height="38" rx="11" className={`panel ${i === 2 ? "a-fix" : ""}`} /><text x={x} y={y + 4.5}>{t}</text><Tick x={x + 32} y={y - 18} at={i === 2 ? 3.1 : 0.5 + i * 0.35} r={8} /></g>)}
    <g className="a-seek"><circle cx="180" cy="105" r="42" className="line-cy" /><path d="M210 135l17 17" className="line-cy" style={{ strokeWidth: 5 }} /></g>
  </Frame>
);
const health = (
  <Frame>
    <rect x="18" y="12" width="236" height="122" rx="12" className="panel" /><path d="M18 38H254" className="wire" /><rect x="32" y="22" width="56" height="7" rx="3.5" className="mut" />
    <path d="M32 86H72l9-22 13 42 11-30 7 10H160l8-18 10 30 8-12H240" className="line-cy a-draw" />
    {[0, 1, 2].map((i) => <rect key={i} x={32 + i * 72} y="114" width={58 - i * 8} height="7" rx="3.5" className="hi a-grow" style={d(0.5 + i * 0.25)} />)}
    <Shield x={304} y={74} k={1.3} at={1.2} />
    <path d="M44 174H316" className="wire" /><path d="M44 174H316" className="line-hi a-flow" />
    {["Code", "Build", "Test", "Ship"].map((t, i) => <g key={t}><rect x={18 + i * 86} y="155" width="66" height="38" rx="11" className="panel" /><text x={51 + i * 86} y="178.5">{t}</text><Tick x={82 + i * 86} y={156} at={1.6 + i * 0.5} r={8} /></g>)}
  </Frame>
);
const command = (
  <Frame>
    {[[58, 42], [58, 168], [216, 42], [216, 168]].map(([x, y], i) => <path key={i} d={`M${x} ${y}L137 105`} className="line-hi a-flow" style={d(i * 0.2)} />)}
    <circle cx="137" cy="105" r="50" className="line-cy a-ring" /><circle cx="137" cy="105" r="38" className="panel" />
    <Shield x={137} y={104} k={0.86} at={0.3} />
    {([["Apps", 58, 42], ["Cloud", 58, 168], ["APIs", 216, 42], ["Mobile", 216, 168]] as const).map(([t, x, y], i) => <g key={t}><rect x={x - 34} y={y - 18} width="68" height="36" rx="11" className="panel" /><text x={x} y={y + 4.5}>{t}</text><Tick x={x + 30} y={y - 17} at={1 + i * 0.35} r={8} /></g>)}
    <rect x="264" y="20" width="84" height="170" rx="12" className="panel" /><rect x="276" y="33" width="40" height="6" rx="3" className="mut" />
    {[34, 52, 44, 66].map((h, i) => <rect key={i} x={277 + i * 16} y={120 - h} width="10" height={h} rx="3" className={`${i === 3 ? "cy" : "hi"} a-rise`} style={d(0.8 + i * 0.2)} />)}
    {[140, 156, 172].map((y, i) => <g key={y}><circle cx="281" cy={y} r="4" className="ok-fill a-pop" style={d(1.8 + i * 0.3)} /><rect x="292" y={y - 3} width={44 - i * 8} height="6" rx="3" className="mut a-grow" style={d(1.8 + i * 0.3)} /></g>)}
  </Frame>
);
export const careerArt = { scan, nodes: nodesArt, health, command };
