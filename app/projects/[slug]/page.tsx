import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CaseStudy } from "@/components/case-study";
import { projects } from "@/content/projects";
import { displayFonts } from "@/lib/fonts";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return projects.find((p) => p.slug === slug); };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await find(props);
  return p ? { title: p.name, description: p.summary, alternates: { canonical: `/projects/${p.slug}` } } : {};
}
export default async function ProjectPage(props: Props) {
  const p = await find(props);
  if (!p) notFound();
  const i = projects.indexOf(p), n = projects.length;
  return (
    <div className={`ex pj pj-page ${displayFonts}`}>
      <div className="pj-dbody">
        <Link href="/#projects" className="pj-btn"><ArrowLeft size={18} aria-hidden />Back to projects</Link>
        <CaseStudy p={p} page />
        <nav className="pj-dnav" aria-label="More projects">{([["Previous project", projects[(i + n - 1) % n]], ["Next project", projects[(i + 1) % n]]] as const).map(([l, x]) => <Link key={l} href={`/projects/${x.slug}`} style={{ "--a": x.accent } as React.CSSProperties}><small>{l}</small>{x.name}</Link>)}</nav>
      </div>
    </div>
  );
}
