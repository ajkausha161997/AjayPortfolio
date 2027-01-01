import type { Metadata } from "next";
import Link from "next/link";
import { about, careerStats, heroStats, profile, roles } from "@/content/portfolio";
import { awards, certifications, education } from "@/content/recognition";
import { expertise, layers } from "@/content/expertise";
import { formatDate, getArticles } from "@/lib/articles";
import { siteUrl } from "@/lib/site";
import { About } from "@/components/about";
import { iconPaths, techIcons } from "@/components/brand-icon";
import { Career } from "@/components/career";
import { Contact } from "@/components/contact";
import { Expertise } from "@/components/expertise";
import { Hero } from "@/components/hero";
import { Projects } from "@/components/projects";
import { Recognition } from "@/components/recognition";
import { SecurityLab } from "@/components/security-lab";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const person = {
  "@context": "https://schema.org", "@type": "Person", name: profile.name, jobTitle: roles[0].title, description: profile.description,
  url: siteUrl, image: `${siteUrl}/portrait.jpg`, email: `mailto:${profile.email}`, sameAs: profile.links.map((l) => l.href),
  address: { "@type": "PostalAddress", addressLocality: "Gurugram", addressCountry: "IN" },
  worksFor: { "@type": "Organization", name: roles[0].company },
  alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
  knowsAbout: expertise.map((e) => e.name), award: awards.map((a) => `${a.place}, ${a.name}, ${a.event}`),
  hasCredential: certifications.map((c) => ({ "@type": "EducationalOccupationalCredential", name: c.name })),
};
const thisMonth = () => new Date().toISOString().slice(0, 7);

export default function Home() {
  const articles = getArticles();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />

      <Hero profile={profile} stats={heroStats} icons={iconPaths(profile.links.map((l) => l.label.toLowerCase()))} />

      <SecurityLab />

      <About about={about} name={profile.name} resume={profile.resume} linkedin={profile.links[0].href} />

      <section id="experience">
        <Career roles={roles} icons={iconPaths(roles.flatMap((r) => r.tools.map((t) => t.icon)))} stats={careerStats} now={thisMonth()} resume={profile.resume} />
      </section>

      <Expertise icons={techIcons([...layers, ...expertise].flatMap((x) => ("tools" in x ? [...x.tools, ...(x.languages ?? [])] : x.items).map((i) => i.brand)))}
        metrics={[...heroStats, { value: String(layers.length), unit: "", label: "Security Layers" }]} />

      <Projects resume={profile.resume} linkedin={profile.links[0].href} />

      <Recognition icons={iconPaths(certifications.map((c) => c.brand))} />

      {articles.length > 0 && (
        <section id="writing" className="sec"><div className="wrap">
          <h2 className="h2 rise mb-12">Writing</h2>
          <ul>{articles.slice(0, 4).map((a) => <li key={a.slug} className="border-t border-line py-6"><p className="text-mut">{formatDate(a.date)}</p><h3 className="h3"><Link href={`/writing/${a.slug}`} className="hover:underline">{a.title}</Link></h3><p className="text-mut">{a.summary}</p></li>)}</ul>
          {articles.length > 4 && <Link href="/writing" className="btn mt-4">All articles</Link>}
        </div></section>
      )}

      <Contact icons={iconPaths(profile.links.map((l) => l.label.toLowerCase()))} />
    </>
  );
}
