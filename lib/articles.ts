import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const dir = path.join(process.cwd(), "content/articles");
export type Article = { slug: string; title: string; summary: string; date: string; tags: string[]; body: string };

export function getArticles(): Article[] {
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, f), "utf8"));
      return { slug: f.slice(0, -3), title: String(data.title), summary: String(data.summary ?? ""), date: new Date(data.date).toISOString().slice(0, 10), tags: data.tags ?? [], body: content };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
export const formatDate = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
