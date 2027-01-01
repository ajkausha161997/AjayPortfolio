import { ArrowUpRight, Download, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { CopyButton } from "@/components/copy-button";
import { contact, profile } from "@/content/portfolio";
import { displayFonts } from "@/lib/fonts";

/** `icons` holds the logo path for each profile link, keyed by its lower-case label. */
export function Contact({ icons }: { icons: Record<string, string> }) {
  return (
    <section id="contact" aria-labelledby="ct-title" className={`ct ${displayFonts}`}>
      <div className="ex-wrap ct-grid">
        <div className="ct-info">
          <p className="ex-eyebrow"><i aria-hidden />{contact.label}</p>
          <h2 id="ct-title" className="ct-title rise">{contact.heading} <span>{contact.mark}</span></h2>
          <p className="ct-lead">{contact.text}</p>
          <p className="ct-open"><i aria-hidden />{profile.availability}</p>
          <ul className="ct-ways">
            <li><span className="ct-icon" aria-hidden><Mail size={21} /></span><p><small>Email</small><a href={`mailto:${profile.email}`}>{profile.email}</a></p><CopyButton text={profile.email} label="Copy email address" /></li>
            {profile.links.map((l) => {
              const d = icons[l.label.toLowerCase()];
              return <li key={l.href}><span className="ct-icon" aria-hidden>{d ? <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d={d} /></svg> : <ArrowUpRight size={21} />}</span><p><small>{l.label}</small><a href={l.href} target="_blank" rel="noopener noreferrer">View my profile<span className="sr-only"> on {l.label} (opens in a new tab)</span></a></p><ArrowUpRight size={20} className="ct-out" aria-hidden /></li>;
            })}
            <li><span className="ct-icon" aria-hidden><MapPin size={21} /></span><p><small>Location</small><span>{profile.location}</span></p></li>
          </ul>
          <a href={profile.resume} download className="btn ct-resume"><Download size={18} aria-hidden />Download resume</a>
        </div>
        <ContactForm email={profile.email} />
      </div>
    </section>
  );
}
