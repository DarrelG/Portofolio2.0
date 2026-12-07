import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import Socials from "@/components/Socials";
import Timeline from "@/components/Timeline";
import { ArrowLeftIcon, DownloadIcon } from "@/components/Icons";
import { asset, education, experience, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "My Story",
  description: "About Darrel Gautama — Software Engineer and Computer Science student at Bina Nusantara University.",
};

const facts = [
  { label: "Based in", value: "Tangerang, Indonesia" },
  { label: "University", value: "Bina Nusantara University" },
  { label: "Major", value: "Computer Science — Software Engineering" },
  { label: "Coding since", value: "2020" },
];

export default function MyStory() {
  return (
    <section className="relative isolate min-h-svh overflow-x-clip bg-ink-800 pb-24 pt-32">
      <div className="bg-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute -left-40 top-20 -z-10 size-[28rem] rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />

      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <Link href="/" className="group inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
            <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-1" />
            Back to home
          </Link>
        </Reveal>

        <div className="mt-12 grid gap-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <Reveal delay={100}>
              <p className="mb-4 flex items-center gap-3 text-sm uppercase tracking-[0.25em] text-gray-400">
                <span className="h-px w-8 bg-accent" />
                Who am I?
              </p>
              <h1 className="text-4xl font-bold sm:text-6xl">
                About Me<span className="text-accent">.</span>
              </h1>
            </Reveal>

            <Reveal delay={200} className="mt-10 space-y-5 text-lg leading-relaxed text-gray-300">
              <p>
                Hey there, I&apos;m a <span className="text-white">Software Engineer and Developer</span>. I&apos;m
                currently studying at Bina Nusantara University, majoring in Computer Science with a focus on
                Software Engineering.
              </p>
              <p>
                I believe technology is always evolving, so we must keep learning to keep up with it. Becoming a
                developer is certainly not just about learning from books or lectures — let&apos;s learn together
                by connecting with each other and sharing experiences.
              </p>
            </Reveal>

            <Reveal delay={300} className="mt-10 flex flex-wrap items-center gap-6">
              <a
                href={asset(site.resume)}
                download
                className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-ink-950 transition-colors hover:bg-accent-strong"
              >
                <DownloadIcon className="size-4 transition-transform group-hover:translate-y-0.5" />
                Download CV
              </a>
              <Socials />
            </Reveal>
          </div>

          <Reveal delay={300}>
            <dl className="divide-y divide-white/5 rounded-2xl border border-white/10 bg-ink-900/70 p-2 backdrop-blur">
              {facts.map(({ label, value }) => (
                <div key={label} className="px-5 py-5">
                  <dt className="text-xs uppercase tracking-[0.2em] text-gray-500">{label}</dt>
                  <dd className="mt-2 text-lg text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div id="experience" className="mt-28 grid gap-12 lg:grid-cols-[1fr_2fr]">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <p className="mb-4 flex items-center gap-3 text-sm uppercase tracking-[0.25em] text-gray-400">
              <span className="h-px w-8 bg-accent" />
              Career
            </p>
            <h2 className="text-3xl font-bold sm:text-4xl">
              Experience<span className="text-accent">.</span>
            </h2>
            <p className="mt-4 max-w-sm text-gray-400">
              Where I&apos;ve worked and contributed — from modernizing production Rails apps to building APIs and mentoring fellow students.
            </p>
          </Reveal>
          <Timeline items={experience} />
        </div>

        <div className="mt-24 grid gap-12 lg:grid-cols-[1fr_2fr]">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <p className="mb-4 flex items-center gap-3 text-sm uppercase tracking-[0.25em] text-gray-400">
              <span className="h-px w-8 bg-accent" />
              Background
            </p>
            <h2 className="text-3xl font-bold sm:text-4xl">
              Education<span className="text-accent">.</span>
            </h2>
          </Reveal>
          <Timeline items={education} />
        </div>
      </div>
    </section>
  );
}
