/**
 * The fictional system behind the security lab. Pure, so it can be tested.
 * Positions are percentages of the diagram: `wide` for larger screens, `tall` for phones.
 */
type Node = {
  label: string; wide: [number, number]; tall: [number, number];
  purpose: string;
  /** The defensive control on offer, and why it helps. Left out for the internet, which nobody can harden. */
  control?: string; points?: string[]; why?: string;
};
export const nodes = {
  net: { label: "Internet", wide: [8, 50], tall: [50, 7.5], purpose: "Where every visitor comes from, including attackers. You cannot control it, so treat everything from here as untrusted." },
  web: { label: "Web Application", wide: [29, 15], tall: [17, 27], purpose: "What people use in their browser. It takes input from anyone.", control: "Secure input handling", points: ["Validate input and encode output", "Application security controls"], why: "Hostile input stops at the front door." },
  mob: { label: "Mobile Application", wide: [29, 50], tall: [50, 27], purpose: "Runs on phones you do not own, so it can be taken apart and studied.", control: "Mobile app hardening", points: ["Secure storage on the device", "Certificate pinning"], why: "A copied or modified app gains an attacker far less." },
  ci: { label: "CI/CD", wide: [29, 85], tall: [83, 27], purpose: "Builds and ships the software. Whoever controls it controls every release.", control: "Automated security scanning", points: ["Scan code and dependencies on every build", "Policy gates before release"], why: "Unsafe changes stop before they ship." },
  api: { label: "API", wide: [50, 31], tall: [33, 50], purpose: "Connects the apps to everything behind them, so most routes pass through it.", control: "Authentication and authorisation", points: ["Check every request for every object", "Rate limiting"], why: "One control here cuts off several routes at once." },
  sec: { label: "Secrets", wide: [50, 81], tall: [83, 50], purpose: "Passwords, keys and tokens that systems use to trust each other.", control: "Secure secrets management", points: ["Keep secrets in a vault, never in code", "Scan for leaks and rotate keys"], why: "A leaked key stops working before it is useful." },
  id: { label: "Identity", wide: [71, 14], tall: [18, 72], purpose: "Decides who someone is and what they may do.", control: "Multi-factor authentication", points: ["A second factor for every sign-in", "Short sessions"], why: "A stolen password is no longer enough." },
  cloud: { label: "Cloud Role", wide: [71, 63], tall: [68, 72], purpose: "The permissions a service runs with. Too many, and one mistake opens everything.", control: "Least-privilege permissions", points: ["Grant only what each service needs", "Review the configuration regularly"], why: "A breached service cannot reach further." },
  data: { label: "Data", wide: [92, 39], tall: [50, 92], purpose: "What the attacker is after.", control: "Encryption and access controls", points: ["Encrypt stored data", "Limit and log who can read it"], why: "This limits the damage if someone gets in. It does not close a route, so the score stays the same." },
} as const satisfies Record<string, Node>;
export type NodeId = keyof typeof nodes;
export const ids = Object.keys(nodes) as NodeId[];
export const info = (id: NodeId): Node => nodes[id];
export const edges: [NodeId, NodeId][] = [["net", "web"], ["net", "mob"], ["net", "ci"], ["web", "api"], ["mob", "api"], ["ci", "sec"], ["api", "id"], ["api", "cloud"], ["sec", "cloud"], ["id", "data"], ["cloud", "data"]];
export type Applied = ReadonlySet<NodeId>;

/** Every open route from the internet to the data, shortest first. Protecting the data itself closes none. */
export function openRoutes(applied: Applied): NodeId[][] {
  const walk = (at: NodeId, path: NodeId[]): NodeId[][] =>
    at === "data" ? [path] : edges.filter(([a, b]) => a === at && (b === "data" || !applied.has(b))).flatMap(([, b]) => walk(b, [...path, b]));
  return walk("net", ["net"]).sort((a, b) => a.length - b.length);
}
export const allRoutes = openRoutes(new Set());

/** Everything the dashboard shows, worked out from the controls applied. */
export function summary(applied: Applied) {
  const open = openRoutes(applied), closed = allRoutes.length - open.length, score = Math.round((closed / allRoutes.length) * 100);
  const level = score === 100 ? "done" : score >= 70 ? "strong" : score >= 40 ? "better" : "exposed";
  return { open, closed, score, controls: applied.size, level: level as "done" | "strong" | "better" | "exposed" };
}

export type NodeState = "source" | "risk" | "safe" | "cut";
export function nodeState(id: NodeId, applied: Applied, open: NodeId[][]): NodeState {
  if (id === "net") return "source";
  if (applied.has(id) || (id === "data" && !open.length)) return "safe";
  return open.some((r) => r.includes(id)) ? "risk" : "cut";
}

const uses = (route: NodeId[], [a, b]: [NodeId, NodeId]) => { const i = route.indexOf(a); return i > -1 && route[i + 1] === b; };
export type EdgeState = "open" | "active" | "idle" | "done";
export function edgeState(edge: [NodeId, NodeId], open: NodeId[][], selected: NodeId | null): EdgeState {
  if (!open.length) return "done";
  const through = open.filter((r) => uses(r, edge));
  return !through.length ? "idle" : selected && through.some((r) => r.includes(selected)) ? "active" : "open";
}

/** The component whose control closes the most routes next. */
export function bestNext(applied: Applied): NodeId | null {
  const now = openRoutes(applied).length;
  const gain = (id: NodeId) => now - openRoutes(new Set([...applied, id])).length;
  return ids.filter((id) => info(id).control && !applied.has(id) && gain(id) > 0).sort((a, b) => gain(b) - gain(a))[0] ?? null;
}

/** A point on the curve between two components, in percentages. */
export function pointOn(a: NodeId, b: NodeId, t: number, tall: boolean): [number, number] {
  const [x1, y1] = nodes[a][tall ? "tall" : "wide"], [x2, y2] = nodes[b][tall ? "tall" : "wide"];
  const mix = (p0: number, p1: number, p2: number, p3: number) => (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return tall ? [mix(x1, x1, x2, x2), mix(y1, my, my, y2)] : [mix(x1, mx, mx, x2), mix(y1, y1, y2, y2)];
}
