import Link from "next/link";
import Reveal from "@/components/Reveal";
import Socials from "@/components/Socials";
import ShotStack from "@/components/ShotStack";
import Spotlight from "@/components/Spotlight";
import { ArrowRightIcon, DownloadIcon, GitHubIcon, MailIcon } from "@/components/Icons";
import { asset, featured, site } from "@/lib/site";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 flex items-center gap-3 text-sm uppercase tracking-[0.25em] text-gray-400">
      <span className="h-px w-8 bg-accent" />
      {children}
    </p>
  );
}

function CodeCard() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[2rem] bg-accent/10 blur-3xl" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink-950/80 shadow-2xl shadow-black/40">
        <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
          <span className="ml-3 text-xs text-gray-500">darrel.ts</span>
        </div>
        {/* Each line "types" in after the one before it (see .type-line in globals.css) */}
        <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-7 sm:text-sm">
          <code>
            {[
              <>
                <span className="text-[#c792ea]">const</span> <span className="text-[#82aaff]">darrel</span> = {"{"}
              </>,
              <>
                {"  "}role: <span className="text-[#c3e88d]">&quot;Software Engineer&quot;</span>,
              </>,
              <>
                {"  "}based: <span className="text-[#c3e88d]">&quot;Tangerang&quot;</span>,
              </>,
              <>
                {"  "}study: <span className="text-[#c3e88d]">&quot;Computer Science&quot;</span>,
              </>,
              <>
                {"  "}codingSince: <span className="text-accent">2020</span>,
              </>,
              <>
                {"  "}keepLearning: <span className="text-[#ff9cac]">true</span>,
              </>,
              <>
                {"}"};<span className="type-caret" aria-hidden="true" />
              </>,
            ].map((line, i) => (
              <span key={i} className="type-line" style={{ "--i": i } as React.CSSProperties}>
                {line}
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* ───────────── Hero ───────────── */}
      <section id="home" className="relative isolate flex min-h-svh items-center overflow-hidden bg-ink-800">
        <div className="bg-grid absolute inset-0 -z-10" aria-hidden="true" />
        <Spotlight />
        <div className="absolute -right-40 -top-40 -z-10 size-[32rem] rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />

        <div className="mx-auto grid w-full max-w-6xl items-center gap-16 px-6 pb-20 pt-32 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <Reveal>
              <Eyebrow>Introductions</Eyebrow>
            </Reveal>
            <Reveal delay={100}>
              <h1 className="text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                Darrel
                <br />
                Gautama<span className="text-accent">.</span>
              </h1>
            </Reveal>
            <Reveal delay={200}>
              <div className="mt-6 h-1.5 w-16 rounded-full bg-accent" />
            </Reveal>
            <Reveal delay={300}>
              <p className="mt-8 max-w-xl text-xl text-gray-200 sm:text-2xl">
                {site.role}, based in Tangerang.
              </p>
              <p className="mt-3 max-w-xl text-gray-400">
                Programming since 2020 and genuinely interested in technology — always learning, always building.
              </p>
            </Reveal>
            <Reveal delay={400}>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  href="/MyStory/"
                  className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-ink-950 transition-colors hover:bg-accent-strong"
                >
                  My Story
                  <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href={asset(site.resume)}
                  download
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/5"
                >
                  <DownloadIcon className="size-4" />
                  Download CV
                </a>
                <Link
                  href="/Terminal/"
                  className="group inline-flex items-center gap-2 px-2 py-3 font-mono text-sm text-gray-400 transition-colors hover:text-accent"
                >
                  <span className="text-accent">&gt;_</span>
                  <span className="link-underline">try the terminal</span>
                </Link>
              </div>
            </Reveal>
            <Reveal delay={500}>
              <Socials className="mt-12" />
            </Reveal>
          </div>

          <Reveal delay={300} className="hidden lg:block">
            <CodeCard />
          </Reveal>
        </div>

        <a
          href="#works"
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs uppercase tracking-[0.3em] text-gray-500 transition-colors hover:text-white sm:flex"
          aria-label="Scroll to works"
        >
          Scroll
          <span className="h-10 w-px animate-pulse bg-gradient-to-b from-gray-500 to-transparent" />
        </a>
      </section>

      {/* ───────────── Works ───────────── */}
      <section id="works" className="bg-ink-900 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <Eyebrow>Content</Eyebrow>
            <h2 className="text-3xl font-bold sm:text-4xl">Project Highlight</h2>
          </Reveal>

          <div className="mt-14 grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
            {/* Screenshot collage */}
            <Reveal className="order-1">
              <ShotStack shots={featured.shots.map((s) => ({ ...s, src: asset(s.src) }))} />
            </Reveal>

            {/* Description */}
            <Reveal delay={150} className="order-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-block rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
                  {featured.kind}
                </span>
                <span className="text-xs text-gray-500">{featured.version}</span>
              </div>
              <h3 className="mt-5 text-4xl font-bold">{featured.name}</h3>
              <p className="mt-3 text-lg text-gray-200">{featured.tagline}</p>
              <p className="mt-5 leading-relaxed text-gray-400">{featured.summary}</p>

              <ul className="stagger mt-6 space-y-2.5 text-sm text-gray-300">
                {featured.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                    {p}
                  </li>
                ))}
              </ul>

              <p className="mt-8 text-sm uppercase tracking-[0.2em] text-gray-500">Tech stack</p>
              <ul className="stagger mt-4 flex flex-wrap gap-2">
                {featured.stack.map((t) => (
                  <li
                    key={t}
                    className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-gray-300"
                  >
                    {t}
                  </li>
                ))}
              </ul>

              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a
                  href={featured.download}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-accent-strong"
                >
                  <DownloadIcon className="size-4" />
                  Download
                </a>
                <a
                  href={featured.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white"
                >
                  <GitHubIcon className="size-4" />
                  Source
                </a>
                <Link href="/MyProject/" className="group inline-flex items-center gap-2 text-sm font-semibold text-accent">
                  <span className="link-underline">See more projects</span>
                  <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────── Contact ───────────── */}
      <section id="contact" className="bg-ink-800 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-900 px-6 py-16 text-center sm:px-16 sm:py-20">
            <div className="absolute left-1/2 top-0 -z-0 h-48 w-2/3 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
            <div className="relative">
              <p className="text-sm uppercase tracking-[0.25em] text-gray-400">Contact</p>
              <h2 className="mt-6 text-4xl font-bold leading-tight sm:text-6xl">
                Got a project?
                <br />
                <span className="text-accent">Let&apos;s talk.</span>
              </h2>
              <p className="mx-auto mt-6 max-w-md text-gray-400">
                Let&apos;s talk about your project, or feel free to just say hi.
              </p>
              <a
                href={`mailto:${site.email}?subject=${encodeURIComponent("From Website Email")}`}
                className="group mt-10 inline-flex max-w-full items-center gap-3 rounded-full bg-white px-6 py-4 font-semibold text-ink-950 transition-colors hover:bg-accent sm:px-8"
              >
                <MailIcon className="size-5 shrink-0" />
                <span className="truncate">{site.email}</span>
                <ArrowRightIcon className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
              </a>
              <Socials className="mt-10 justify-center" />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
