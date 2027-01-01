import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { headers } from "next/headers";
import { profile } from "@/content/portfolio";
import { siteUrl } from "@/lib/site";
import { getArticles } from "@/lib/articles";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const title = `${profile.name}, ${profile.title}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s | ${profile.name}` },
  description: profile.description,
  authors: [{ name: profile.name }],
  openGraph: { type: "website", siteName: profile.name, title, description: profile.description, url: "/" },
  twitter: { card: "summary_large_image", title, description: profile.description },
};
export const viewport: Viewport = { themeColor: "#08090c", width: "device-width", initialScale: 1 };

/**
 * On an ordinary visit, `data-lazy` lets blocks marked `data-later` sit out the first layout (see globals.css).
 * Jumps (a hash, a reload, back/forward, an in-page link) need true heights, so they switch it off before the browser scrolls.
 */
const lazyScript = `(()=>{const h=document.documentElement,n=performance.getEntriesByType("navigation")[0],off=()=>h.removeAttribute("data-lazy");if(location.hash||n&&n.type!=="navigate")return;h.setAttribute("data-lazy","");addEventListener("click",e=>{if(e.target.closest&&e.target.closest('a[href*="#"]'))off()},true);addEventListener("popstate",off)})()`;
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en" data-theme="dark" className={geist.variable} suppressHydrationWarning>
      <head><script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `${themeScript};${lazyScript}` }} /></head>
      <body>
        <a href="#main" className="btn btn-hi fixed left-4 top-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
        <Header hasWriting={getArticles().length > 0} />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer hasWriting={getArticles().length > 0} />
      </body>
    </html>
  );
}
