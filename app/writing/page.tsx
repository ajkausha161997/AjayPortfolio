import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, getArticles } from "@/lib/articles";

export const metadata: Metadata = { title: "Writing", description: "Articles on application and offensive security.", alternates: { canonical: "/writing" } };
export default function Writing() {
  const articles = getArticles();
  if (!articles.length) notFound();
  return <div className="wrap py-14"><h1 className="h1 mb-12">Writing</h1><ul>{articles.map((a) => <li key={a.slug} className="border-t border-line py-6"><p className="text-mut">{formatDate(a.date)}</p><h2 className="h3"><Link href={`/writing/${a.slug}`} className="hover:underline">{a.title}</Link></h2><p className="text-mut">{a.summary}</p></li>)}</ul></div>;
}
