import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import FeedApp from "@/components/feed/FeedApp";
import { ArrowLeftIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Feed",
  description: "Posts and conversations on Darrel Gautama's portfolio, hosted on his home server.",
};

export default function FeedPage() {
  return (
    <section className="relative isolate min-h-svh overflow-x-clip bg-ink-800 pb-24 pt-32">
      <div className="bg-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute -left-40 top-32 -z-10 size-[28rem] rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />

      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <Reveal>
          <Link href="/" className="group inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
            <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-1" />
            Back to home
          </Link>
        </Reveal>

        <Reveal delay={100} className="mt-12">
          <p className="mb-4 flex items-center gap-3 text-sm uppercase tracking-[0.25em] text-gray-400">
            <span className="h-px w-8 bg-accent" />
            Community
          </p>
          <h1 className="text-4xl font-bold sm:text-6xl">
            Feed<span className="text-accent">.</span>
          </h1>
          <p className="mt-6 text-gray-400">
            Say hi, share what you&apos;re building, or ask me anything. Every post here is stored on a server in my
            home, built and run by me.
          </p>
        </Reveal>

        <Reveal delay={200} className="mt-10">
          <FeedApp />
        </Reveal>
      </div>
    </section>
  );
}
