"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const sectionLinks = [
  { id: "home", label: "Home" },
  { id: "works", label: "Works" },
  { id: "contact", label: "Contact" },
];

const pageLinks = [
  { href: "/MyStory/", label: "My Story" },
  { href: "/MyProject/", label: "Projects" },
];

const normalize = (p: string) => (p.endsWith("/") ? p : `${p}/`);

export default function Navbar() {
  const pathname = normalize(usePathname());
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");

  // Solid background once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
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
                <Link href={`/#${id}`} className={linkClass(isActive)}>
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
          {[...sectionLinks.map(({ id, label }) => ({ href: `/#${id}`, label })), ...pageLinks].map(
            ({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-3 text-gray-300 hover:bg-white/5 hover:text-white"
                >
                  {label}
                </Link>
              </li>
            ),
          )}
        </ul>
      )}
    </header>
  );
}
