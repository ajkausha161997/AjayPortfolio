import { ChartNoAxesCombined, ShieldCheck, Smartphone, Workflow } from "lucide-react";
import { useId } from "react";
import type { Project } from "@/content/projects";

/** The official APEX mark, from the project's own logo files. */
export function ApexMark() {
  const id = useId();
  return <svg viewBox="0 0 200 184" aria-hidden><defs><linearGradient id={id} x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stopColor="#00F0F4" /><stop offset=".5" stopColor="#00C8FF" /><stop offset="1" stopColor="#2563EB" /></linearGradient></defs><path fill={`url(#${id})`} d="M100 8 L196 176 L147 150 L100 66 L53 150 L4 176 Z" /><path fill={`url(#${id})`} d="M100 111 L150 163 L100 139 L50 163 Z" /></svg>;
}
/** Cybersure has no logo file, so this is a simple drawn icon, like the other three. */
export function ProjectIcon({ slug }: { slug: Project["slug"] }) {
  if (slug === "apex") return <ApexMark />;
  const Icon = { cybersure: ShieldCheck, "executive-dashboard": ChartNoAxesCombined, "vapt-framework": Workflow, "testing-standards": Smartphone }[slug];
  return <Icon strokeWidth={1.7} aria-hidden />;
}
