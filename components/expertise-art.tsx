import { Bug, Check, Cloud, Code, Database, FileChartColumn, KeyRound, type LucideIcon, Radar, ScanSearch, Search, Server, ShieldCheck, Smartphone, Target } from "lucide-react";
import type { TechIcon } from "@/components/brand-icon";
import type { Area } from "@/content/expertise";

/**
 * One drawing per expertise card, 320 wide and 150 high, or 250 high for the three that lead a row. Each shows its finished state at rest. The a-* classes move only
 * while the card is active (see "Expertise" in globals.css). `d` is a start delay in seconds.
 */
const d = (s: number, more: Record<string, string> = {}) => ({ "--d": `${s}s`, ...more }) as React.CSSProperties;
const Tick = ({ x, y, at }: { x: number; y: number; at: number }) => <g className="a-pop" style={d(at)}><circle cx={x} cy={y} r="9" className="ok" /><path d={`m${x - 4} ${y}l3 3 5-6`} className="tick" /></g>;
const Box = ({ x, y, w = 40, h = 34, icon: Icon, at, cls = "" }: { x: number; y: number; w?: number; h?: number; icon: LucideIcon; at?: number; cls?: string }) => <g className={at === undefined ? cls : `a-pop ${cls}`} style={d(at ?? 0)}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="9" className="box" /><Icon x={x - 9} y={y - 9} width="18" height="18" strokeWidth={1.7} className="ico" /></g>;

const art: Record<Area["id"], (icons: Record<string, TechIcon>) => React.ReactNode> = {
  offensive: () => <>
    {[112, 80, 46].map((r, i) => <circle key={r} cx="160" cy="125" r={r} className="line a-ring" style={d(i * 0.25)} />)}
    <path d="M34 125H286M160 2V248" className="line dim" />{Array.from({ length: 24 }, (_, i) => <path key={i} d="M160 13V19" className="line" transform={`rotate(${i * 15} 160 125)`} />)}
    <g className="a-spin" style={{ transformOrigin: "160px 125px", transformBox: "view-box" }}><path d="M160 125V13A112 112 0 0 1 257 69Z" className="sweep" /><path d="M160 125 257 69" className="hi" /></g>
    {[[220, 76, 0.2], [104, 88, 1.9], [196, 184, 0.9], [90, 162, 1.4], [142, 52, 2.3], [248, 142, 0.6]].map(([x, y, at], i) => <g key={i}><circle cx={x} cy={y} r="15" className={`a-blip halo ${i < 2 ? "red" : ""}`} style={d(at)} /><circle cx={x} cy={y} r="5.5" className={i < 2 ? "dot red" : "dot"} /></g>)}
    <circle cx="160" cy="125" r="20" className="box" /><Target x="149" y="114" width="22" height="22" strokeWidth={1.7} className="ico cyi" />
    {([[16, 16, Smartphone], [282, 16, Code], [16, 212, Cloud], [282, 212, Bug]] as const).map(([x, y, I]) => <I key={`${x}${y}`} x={x} y={y} width="22" height="22" strokeWidth={1.6} className="ico" />)}
  </>,
  appsec: () => <>
    <path d="M104 54V75H216V54M160 75V106M104 75V98M216 75V98" className="line a-flow" />
    <Box x={104} y={46} icon={Smartphone} /><Box x={216} y={46} icon={Code} /><Box x={160} y={75} w={46} h={40} icon={Server} /><Box x={160} y={118} icon={Database} />
    {["M160 3 264 20V68", "M264 68C264 112 214 138 160 148", "M160 148C106 138 56 112 56 68", "M56 68V20L160 3"].map((p, i) => <path key={p} d={p} pathLength={1} className="hi a-draw" style={d(i * 0.22)} />)}
    <Tick x={250} y={100} at={1.1} />
  </>,
  devsecops: () => <>
    <path d="M36 62H284" className="line" /><path d="M36 62H284" className="hi a-flow" />
    {(["Commit", "Build", "Scan", "Gate", "Deploy"] as const).map((n, i) => { const x = 36 + i * 62; return <g key={n}><circle cx={x} cy="62" r="17" className="box" /><text x={x} y="102" className="txt" textAnchor="middle">{n}</text><Tick x={x} y={62} at={0.25 + i * 0.4} /></g>; })}
    <circle r="5" cx="36" cy="62" className="dot cy a-run" />
    <rect x="110" y="118" width="100" height="22" rx="11" className="box" /><text x="160" y="133" className="txt okt" textAnchor="middle">Gate passed</text>
  </>,
  cloud: () => <>
    <path d="M62 40H112M62 112H118M258 40H208M258 112H202" className="line a-flow" />
    <g className="a-float"><path d="M128 104a26 26 0 0 1-3-51 36 36 0 0 1 69-6 28 28 0 0 1-2 57Z" className="cloud" /><ShieldCheck x="146" y="60" width="28" height="28" strokeWidth={1.6} className="ico cyi" /></g>
    <ellipse cx="160" cy="76" rx="76" ry="62" pathLength={1} className="hi dash a-guard" />
    <Box x={42} y={40} icon={Server} at={0.1} /><Box x={42} y={112} icon={Database} at={0.25} /><Box x={278} y={40} icon={KeyRound} at={0.4} /><Box x={278} y={112} icon={ScanSearch} at={0.55} />
  </>,
  code: () => <>
    <rect x="14" y="8" width="292" height="134" rx="11" className="box" /><path d="M14 32H306" className="line" />{[28, 41, 54].map((x) => <circle key={x} cx={x} cy="20" r="3.5" className="mutf" />)}<text x="292" y="24" className="txt" textAnchor="end">UserDao.java</text>
    <rect x="15" y="57" width="290" height="20" className="bad" /><rect x="15" y="79" width="290" height="20" className="good a-show" style={d(0.9)} />
    <g className="mono"><text x="26" y="50"><tspan className="k">String</tspan> sql = <tspan className="s">&quot;SELECT * FROM users &quot;</tspan></text><text x="26" y="71"><tspan className="m">-</tspan> + <tspan className="s">&quot;WHERE id=&quot;</tspan> + id;</text><text x="26" y="93" className="a-show" style={d(0.9)}><tspan className="p">+</tspan> + <tspan className="s">&quot;WHERE id=?&quot;</tspan>;</text><text x="26" y="115"><tspan className="k">return</tspan> db.query(sql, id);</text></g>
    <rect x="15" y="36" width="290" height="3" className="scan a-scan" /><Tick x={288} y={89} at={1.3} />
  </>,
  tools: (icons) => {
    const at = [[160, 27], [238, 50], [280, 108], [266, 174], [202, 217], [118, 217], [54, 174], [40, 108], [82, 50]], glyph: (string | LucideIcon)[] = ["burpsuite", "checkmarx", "snyk", ShieldCheck, Radar, Search, ScanSearch, Bug, Smartphone];
    return <>{at.map(([x, y], i) => <path key={i} d={`M160 125 ${x} ${y}`} className="line a-flow" />)}
      <circle cx="160" cy="125" r="34" className="box a-throb" /><ShieldCheck x="142" y="107" width="36" height="36" strokeWidth={1.6} className="ico cyi" />
      {at.map(([x, y], i) => { const g = glyph[i], logo = typeof g === "string" ? icons[g] : undefined, G = g as LucideIcon; return <g key={i} className="a-hop" style={d(i * 0.12)}><circle cx={x} cy={y} r="23" className="box" />{logo ? <svg x={x - 12} y={y - 12} width="24" height="24" viewBox="0 0 24 24"><path d={logo.d} fill={logo.c} /></svg> : <G x={x - 12} y={y - 12} width="24" height="24" strokeWidth={1.7} className="ico" />}</g>; })}</>;
  },
  reverse: () => <>
    <g className="mono bits">{["01001101", "10110010", "01101001", "11000110", "00111010", "10010111"].map((b, i) => <text key={b} x="16" y={29 + i * 21} className="a-bits" style={d(i * 0.16)}>{b}</text>)}</g>
    <path d="M104 75H150" className="hi a-flow" /><path d="m144 68 8 7-8 7" className="hi" />
    <path d="M196 42V75M196 75H246M196 75V112M246 75V38M246 75V112M196 112H288V75H246" className="line" />
    <Box x={196} y={32} icon={Smartphone} at={0.5} /><Box x={196} y={118} icon={Database} at={0.9} /><Box x={246} y={75} icon={Code} at={0.7} cls="main" /><Box x={246} y={30} icon={KeyRound} at={1.1} /><Box x={290} y={118} icon={Server} at={1.3} />
  </>,
  frameworks: () => <>
    {["OWASP ASVS", "OWASP MASVS", "NIST 800-53", "ISO 27001", "PCI DSS", "MITRE ATT&CK"].map((n, i) => { const y = 6 + i * 41; return <g key={n}><rect x="22" y={y} width="276" height="33" rx="9" className="box" /><text x="58" y={y + 21} className="txt">{n}</text><path d={`M176 ${y + 16.5}H274`} className="line thick" /><path d={`M176 ${y + 16.5}H274`} pathLength={1} className="okl thick a-draw" style={d(0.15 + i * 0.22)} /><Tick x={40} y={y + 16.5} at={0.35 + i * 0.22} /></g>; })}
  </>,
  automation: () => <>
    <path d="M58 52H262" className="line" /><path d="M58 52H262" className="hi a-flow" /><path d="M262 100C262 138 58 138 58 100" className="line a-flow" />
    {([["Assess", ScanSearch], ["Triage", Target], ["Fix", Code], ["Report", FileChartColumn]] as const).map(([n, I], i) => { const x = 58 + i * 68; return <g key={n}><Box x={x} y={52} w={44} h={40} icon={I} at={0.1 + i * 0.3} /><text x={x} y="92" className="txt" textAnchor="middle">{n}</text></g>; })}
    <circle r="5" cx="58" cy="52" className="dot cy a-run" style={d(0, { "--far": "204px" })} /><Check x="151" y="119" width="18" height="18" strokeWidth={2.4} className="ico okt" />
  </>,
};
export const ExpertiseArt = ({ id, icons }: { id: Area["id"]; icons: Record<string, TechIcon> }) => <svg viewBox={`0 0 320 ${["offensive", "tools", "frameworks"].includes(id) ? 250 : 150}`}>{art[id](icons)}</svg>;
