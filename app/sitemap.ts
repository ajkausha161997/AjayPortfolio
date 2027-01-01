import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { getArticles } from "@/lib/articles";
import { siteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getArticles();
  return ["", ...projects.map((p) => `/projects/${p.slug}`), ...(articles.length ? ["/writing"] : [])].map((p) => ({ url: siteUrl + p }) as MetadataRoute.Sitemap[number])
    .concat(articles.map((a) => ({ url: `${siteUrl}/writing/${a.slug}`, lastModified: a.date })));
}
