import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import ShotStack from "@/components/ShotStack";
import { ArrowLeftIcon, ArrowRightIcon, GitHubIcon } from "@/components/Icons";
import { asset, featured } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects built by Darrel Gautama.",
};

export default function MyProject() {
  return (
    <section className="relative isolate min-h-svh overflow-hidden bg-ink-800 pb-24 pt-32">
      <div className="bg-grid absolute inset-0 -z-10" aria-hidden="true" />

      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <Link href="/" className="group inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
            <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-1" />
            Back to home
          </Link>
        </Reveal>

        <Reveal delay={100} className="mt-12">
          <p className="mb-4 flex items-center gap-3 text-sm uppercase tracking-[0.25em] text-gray-400">
            <span className="h-px w-8 bg-accent" />
            Works
          </p>
          <h1 className="text-4xl font-bold sm:text-6xl">
            Projects<span className="text-accent">.</span>
          </h1>
          <p className="mt-6 max-w-xl text-gray-400">
            A selection of things I&apos;ve built. This page is still growing — more projects are on the way.
          </p>
        </Reveal>

        <Reveal delay={120} className="mt-14">
          <article className="grid items-center gap-10 overflow-hidden rounded-2xl border border-accent/30 bg-ink-900 p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
            <ShotStack shots={featured.shots.map((s) => ({ ...s, src: asset(s.src) }))} interval={6000} />
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                Featured · {featured.kind}
              </span>
              <h2 className="mt-3 text-3xl font-bold">{featured.name}</h2>
              <p className="mt-2 text-lg text-gray-200">{featured.tagline}</p>
              <p className="mt-3 text-gray-400">{featured.summary}</p>

              <ul className="stagger mt-6 space-y-2.5 text-sm text-gray-300">
                {featured.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                    {p}
                  </li>
                ))}
              </ul>

              <ul className="stagger mt-6 flex flex-wrap gap-2">
                {featured.stack.map((t) => (
                  <li key={t} className="rounded-md bg-white/5 px-2.5 py-1 text-xs text-gray-300">
                    {t}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-5 text-sm font-semibold">
                <a
                  href={featured.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-gray-300 hover:text-white"
                >
                  <GitHubIcon className="size-4" />
                  Source
                </a>
                <a
                  href={featured.download}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/dl inline-flex items-center gap-2 text-accent"
                >
                  <span className="link-underline">Download {featured.version}</span>
                  <ArrowRightIcon className="size-4 transition-transform group-hover/dl:translate-x-1" />
                </a>
              </div>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
