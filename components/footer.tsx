import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { profile } from "@/content/portfolio";
import { displayFonts } from "@/lib/fonts";
import { sections } from "@/lib/nav";

const credits = [["NASA", "https://images.nasa.gov"], ["Coverr", "https://coverr.co"], ["Mixkit", "https://mixkit.co"]];

export function Footer({ hasWriting }: { hasWriting: boolean }) {
  return (
    <footer className={`ft ${displayFonts}`}>
      <div className="ex-wrap">
        <div className="ft-top">
          <div className="ft-brand"><Link href="/">{profile.name}</Link><p>{profile.title}</p><p className="ft-tag">{profile.tagline}</p></div>
          <nav aria-labelledby="ft-nav"><h2 id="ft-nav">Explore</h2><ul className="ft-two">{sections(hasWriting).map(([id, label]) => <li key={id}><Link href={`/#${id}`}>{label}</Link></li>)}</ul></nav>
          <div><h2>Connect</h2><ul>
            <li><a href={`mailto:${profile.email}`}>Email</a></li>
            {profile.links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}
            <li><a href={profile.resume} download>Download resume</a></li>
          </ul></div>
        </div>
        <div className="ft-end">
          <p>© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
          <p>Film footage: {credits.map(([n, href], i) => <span key={n}>{i > 0 && ", "}<a href={href} target="_blank" rel="noopener noreferrer">{n}<span className="sr-only"> (opens in a new tab)</span></a></span>)}</p>
          <a href="#main" className="ft-up">Back to top<ArrowUp size={18} aria-hidden /></a>
        </div>
      </div>
    </footer>
  );
}
