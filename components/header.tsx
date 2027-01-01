"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { profile } from "@/content/portfolio";
import { sections } from "@/lib/nav";

export function Header({ hasWriting }: { hasWriting: boolean }) {
  const home = usePathname() === "/";
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const items = sections(hasWriting);

  useEffect(() => {
    if (!home) return setActive("");
    const seen = new IntersectionObserver((es) => es.forEach((e) => setActive((cur) => e.isIntersecting ? e.target.id : cur === e.target.id ? "" : cur)), { rootMargin: "-40% 0px -55%" });
    document.querySelectorAll("main section[id]").forEach((s) => seen.observe(s));
    return () => seen.disconnect();
  }, [home]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  const theme = () => {
    const r = document.documentElement;
    const next = r.dataset.theme === "light" ? "dark" : "light";
    r.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  };
  const link = ([id, label]: string[], cls: string) => (
    <Link key={id} href={`/#${id}`} onClick={() => setOpen(false)} aria-current={active === id ? "true" : undefined}
      className={`${cls} transition-colors hover:text-ink aria-[current]:text-ink ${active === id ? "" : "text-mut"}`}>{label}</Link>
  );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-bg/92 backdrop-blur-sm">
        <div className="wrap flex min-h-[68px] items-center gap-6">
          <Link href="/" className="mr-auto py-2 font-semibold">{profile.name}</Link>
          <nav aria-label="Main" className="hidden items-center gap-6 text-[15px] lg:flex">
            {items.map((i) => link(i, "relative py-3 after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-hi after:transition-transform aria-[current]:after:scale-x-100"))}
          </nav>
          <button type="button" onClick={theme} className="btn btn-icon" aria-label="Switch between dark and light theme">
            <Sun size={18} className="light:hidden" aria-hidden /><Moon size={18} className="hidden light:block" aria-hidden />
          </button>
          <a href={profile.resume} download className="btn btn-hi hidden sm:inline-flex">Resume</a>
          <button ref={toggle} type="button" className="btn btn-icon lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
        {open && (
          <nav id="menu" aria-label="Mobile" className="wrap grid border-t border-line pb-5 pt-2 text-lg lg:hidden">
            {items.map((i) => link(i, "border-b border-line py-3"))}
            <a href={profile.resume} download className="btn btn-hi mt-4">Download resume</a>
          </nav>
        )}
      </header>
      {home && (
        <nav aria-label="Page progress" className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 min-[1440px]:block">
          <div className="absolute inset-y-4 left-1/2 w-px -translate-x-1/2 bg-edge"><div className="progress h-full w-full bg-hi" /></div>
          {items.map(([id, label]) => (
            <Link key={id} href={`/#${id}`} aria-label={label} aria-current={active === id ? "true" : undefined} className="group relative grid size-9 place-items-center">
              <span className="rail-dot" /><span className="rail-tip" aria-hidden>{label}</span>
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
