/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import GitHubProjects from "@/components/GitHubProjects";
import { ArrowLeftIcon } from "@/components/Icons";
import { asset, techStack } from "@/lib/site";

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

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <Reveal delay={150}>
            <article className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-ink-900 transition-colors hover:border-accent/40">
              <div className="overflow-hidden">
                <img
                  src={asset("image1.png")}
                  alt="ImpactHub landing page"
                  className="aspect-video w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6 sm:p-8">
                <span className="text-xs font-semibold uppercase tracking-wider text-accent">College Project</span>
                <h2 className="mt-3 text-2xl font-bold">ImpactHub</h2>
                <p className="mt-3 text-gray-400">
                  A platform where people can find volunteer events, either as a participant or as an organizer.
                  Built for the Software Engineering course.
                </p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {techStack.map((t) => (
                    <li key={t} className="rounded-md bg-white/5 px-2.5 py-1 text-xs text-gray-300">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </Reveal>

          <GitHubProjects />
        </div>

        <p className="mt-10 flex items-center justify-center gap-2 text-xs text-gray-500">
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
          Synced live from GitHub
        </p>
      </div>
    </section>
  );
}
