import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { formatDate, getArticles } from "@/lib/articles";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return getArticles().find((a) => a.slug === slug); };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const a = await find(props);
  return a ? { title: a.title, description: a.summary, alternates: { canonical: `/writing/${a.slug}` }, openGraph: { type: "article", publishedTime: a.date, title: a.title, description: a.summary } } : {};
}
export default async function ArticlePage(props: Props) {
  const a = await find(props);
  if (!a) notFound();
  // Articles are your own files from the repository, so their HTML is trusted. The CSP still blocks inline scripts.
  const html = await marked.parse(a.body);
  return <article className="wrap max-w-[720px]! py-14"><Link href="/writing" className="text-link underline underline-offset-4">All articles</Link><h1 className="h1 mt-8">{a.title}</h1><p className="mb-10 mt-4 text-mut">{[formatDate(a.date), ...a.tags].join(", ")}</p><div className="prose text-lg" dangerouslySetInnerHTML={{ __html: html }} /></article>;
}
