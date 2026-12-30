"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const sectionLinks = [
  { id: "home", label: "Home" },
  { id: "works", label: "Works" },
  { id: "contact", label: "Contact" },
];

const pageLinks = [
  { href: "/MyStory/", label: "My Story" },
  { href: "/MyProject/", label: "Projects" },
  { href: "/Feed/", label: "Feed" },
  { href: "/Terminal/", label: "Terminal" },
];

/** Small ">_" mark next to the Terminal link */
const TermMark = () => (
  <span className="mr-1.5 rounded bg-white/10 px-1 font-mono text-[10px] text-accent">&gt;_</span>
);

const normalize = (p: string) => (p.endsWith("/") ? p : `${p}/`);

function scrollToSection(id: string) {
  if (id === "home") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export default function Navbar() {
  const pathname = normalize(usePathname());
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const progress = useRef<HTMLDivElement>(null);

  // Solid background once the page is scrolled, and the reading-progress line
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Track which home section is on screen
  useEffect(() => {
    if (!isHome) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sectionLinks.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [isHome]);

  // Close the mobile menu on navigation
  useEffect(() => setOpen(false), [pathname]);

  // Arriving on the home page from another page with a hash (e.g. /#works):
  // wait for the page to paint, then scroll to that section.
  useEffect(() => {
    if (!isHome) return;
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = window.setTimeout(() => {
      scrollToSection(id);
      setActive(id);
    }, 80);
    return () => window.clearTimeout(t);
  }, [isHome]);

  const handleSectionClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    setOpen(false);
    if (!isHome) return; // let <Link> go to "/#id"; the effect above scrolls on arrival
    e.preventDefault();
    scrollToSection(id);
    setActive(id);
    window.history.replaceState(null, "", id === "home" ? window.location.pathname : `#${id}`);
  };

  const linkClass = (isActive: boolean) =>
    `relative px-1 py-2 text-sm tracking-wide transition-colors ${
      isActive ? "text-white" : "text-gray-400 hover:text-white"
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? "border-b border-white/5 bg-ink-950/80 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Darrel<span className="text-accent">.</span>
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {sectionLinks.map(({ id, label }) => {
            const isActive = isHome && active === id;
            return (
              <li key={id}>
                <Link
                  href={`/#${id}`}
                  scroll={false}
                  onClick={(e) => handleSectionClick(e, id)}
                  className={linkClass(isActive)}
                >
                  {label}
                  <span
                    className={`absolute -bottom-0.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-accent transition-opacity ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </Link>
              </li>
            );
          })}
          <li className="h-5 w-px bg-white/10" aria-hidden="true" />
          {pageLinks.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className={linkClass(pathname === href)}>
                {href === "/Terminal/" && <TermMark />}
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="-mr-2 grid size-10 place-items-center rounded-lg text-gray-300 hover:bg-white/5 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <ul className="flex flex-col gap-1 border-t border-white/5 px-6 pb-6 pt-2 md:hidden">
          {sectionLinks.map(({ id, label }) => (
            <li key={id}>
              <Link
                href={`/#${id}`}
                scroll={false}
                onClick={(e) => handleSectionClick(e, id)}
                className="block rounded-lg px-3 py-3 text-gray-300 hover:bg-white/5 hover:text-white"
              >
                {label}
              </Link>
            </li>
          ))}
          {pageLinks.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-3 text-gray-300 hover:bg-white/5 hover:text-white"
              >
                {href === "/Terminal/" && <TermMark />}
                {label}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div
        ref={progress}
        className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-accent/40 via-accent to-accent-strong"
        aria-hidden="true"
      />
    </header>
  );
}
