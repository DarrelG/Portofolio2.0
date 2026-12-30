import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import Terminal from "@/components/Terminal";
import { ArrowLeftIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Terminal",
  description: "Get to know Darrel Gautama from an interactive terminal.",
};

export default function TerminalPage() {
  return (
    <section className="relative isolate min-h-svh overflow-x-clip bg-ink-800 pb-24 pt-32">
      <div className="bg-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute -right-40 top-40 -z-10 size-[30rem] rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />

      <div className="mx-auto max-w-5xl px-6">
        <Reveal>
          <Link href="/" className="group inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
            <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-1" />
            Back to home
          </Link>
        </Reveal>

        <Reveal delay={100} className="mt-12">
          <p className="mb-4 flex items-center gap-3 text-sm uppercase tracking-[0.25em] text-gray-400">
            <span className="h-px w-8 bg-accent" />
            Showoff
          </p>
          <h1 className="text-4xl font-bold sm:text-6xl">
            Terminal<span className="text-accent">.</span>
          </h1>
          <p className="mt-6 max-w-xl text-gray-400">
            Prefer a shell to scrolling? Get to know me the developer way. It runs in your browser, so feel free to poke
            around.
          </p>
        </Reveal>

        <Reveal delay={200} className="mt-12">
          <Terminal />
        </Reveal>
      </div>
    </section>
  );
}
