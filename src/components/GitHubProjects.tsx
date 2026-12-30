"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { featured, github } from "@/lib/site";
import { ArrowRightIcon, GitHubIcon } from "./Icons";

export type Repo = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; repos: Repo[] };

const CACHE_KEY = `gh-projects:${github.user}:${github.topic}`;
const CACHE_TTL = 5 * 60 * 1000; // keep within GitHub's 60 req/hour anonymous limit

const languageColors: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Java: "#b07219",
  PHP: "#4F5D95",
  "C#": "#178600",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Ruby: "#701516",
  Go: "#00ADD8",
  Kotlin: "#A97BFF",
  Dart: "#00B4AB",
};

/** "BadminKuy" → "BadminKuy", "email-spam_detector" → "Email Spam Detector" */
export const prettyName = (name: string) =>
  /[-_]/.test(name)
    ? name
        .split(/[-_]+/)
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" ")
    : name;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric" });

export async function fetchRepos(): Promise<Repo[]> {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) {
      const { at, repos } = JSON.parse(cached) as { at: number; repos: Repo[] };
      if (Date.now() - at < CACHE_TTL) return repos;
    }
  } catch {
    /* ignore broken cache */
  }

  const res = await fetch(
    `https://api.github.com/users/${github.user}/repos?per_page=100&sort=pushed`,
    { headers: { Accept: "application/vnd.github+json" } },
  );
  if (res.status === 403 || res.status === 429) {
    throw new Error("GitHub rate limit reached. Please try again in a few minutes.");
  }
  if (!res.ok) throw new Error(`GitHub responded with ${res.status}.`);

  const all = (await res.json()) as Repo[];
  const repos = all
    .filter((r) => !r.fork && r.topics?.includes(github.topic))
    // already shown as the featured card above the list
    .filter((r) => r.name.toLowerCase() !== featured.repo.toLowerCase())
    .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at));

  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), repos }));
  } catch {
    /* storage full / disabled */
  }
  return repos;
}

function SkeletonCard() {
  return (
    <div className="h-full animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-ink-900">
      <div className="aspect-[2/1] bg-white/5" />
      <div className="space-y-3 p-6 sm:p-8">
        <div className="h-3 w-24 rounded bg-white/10" />
        <div className="h-6 w-1/2 rounded bg-white/10" />
        <div className="h-3 w-full rounded bg-white/5" />
        <div className="h-3 w-4/5 rounded bg-white/5" />
      </div>
    </div>
  );
}

function RepoCard({ repo }: { repo: Repo }) {
  const tags = (repo.topics ?? []).filter((t) => t !== github.topic);
  const live = repo.homepage?.trim();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink-900 transition-colors hover:border-accent/40">
      <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden">
        {imgFailed ? (
          <div className="relative grid aspect-[2/1] w-full place-items-center overflow-hidden bg-gradient-to-br from-ink-700 to-ink-950 transition-transform duration-700 group-hover:scale-105">
            <div className="bg-grid absolute inset-0" aria-hidden="true" />
            <div className="absolute -right-10 -top-10 size-40 rounded-full bg-accent/20 blur-2xl" aria-hidden="true" />
            <span className="relative px-6 text-center text-3xl font-bold sm:text-4xl">
              {prettyName(repo.name)}
              <span className="text-accent">.</span>
            </span>
          </div>
        ) : (
          /* GitHub's auto-generated social preview (or the custom one set in repo settings) */
          <img
            src={`https://opengraph.githubassets.com/${Date.parse(repo.pushed_at)}/${repo.full_name}`}
            alt={`${repo.name} preview`}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="aspect-[2/1] w-full bg-white object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
      </a>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <div className="flex items-center gap-4 text-xs text-gray-500">
          {repo.language && (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: languageColors[repo.language] ?? "#9ca3af" }}
              />
              {repo.language}
            </span>
          )}
          {repo.stargazers_count > 0 && <span>★ {repo.stargazers_count}</span>}
          <span>Updated {formatDate(repo.pushed_at)}</span>
        </div>

        <h2 className="mt-3 text-2xl font-bold">{prettyName(repo.name)}</h2>
        <p className={`mt-3 flex-1 ${repo.description ? "text-gray-400" : "italic text-gray-600"}`}>
          {repo.description ?? "No description yet."}
        </p>

        {tags.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2">
            {tags.map((t) => (
              <li key={t} className="rounded-md bg-white/5 px-2.5 py-1 text-xs text-gray-300">
                {t}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-5 text-sm font-semibold">
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-gray-300 hover:text-white"
          >
            <GitHubIcon className="size-4" />
            Source
          </a>
          {live && (
            <a
              href={live.startsWith("http") ? live : `https://${live}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group/live inline-flex items-center gap-2 text-accent"
            >
              <span className="link-underline">Live demo</span>
              <ArrowRightIcon className="size-4 transition-transform group-hover/live:translate-x-1" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function GitHubProjects() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetchRepos()
      .then((repos) => !cancelled && setState({ status: "ready", repos }))
      .catch((e: Error) => !cancelled && setState({ status: "error", message: e.message }));
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === "loading") {
    return (
      <>
        <SkeletonCard />
        <SkeletonCard />
      </>
    );
  }

  if (state.status === "error" || state.repos.length === 0) {
    return (
      <a
        href={`https://github.com/${github.user}?tab=repositories`}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex min-h-72 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-white/15 p-8 text-center transition-colors hover:border-accent/50 hover:bg-white/[0.02]"
      >
        <GitHubIcon className="size-10 text-accent" />
        <h2 className="text-xl font-semibold">
          {state.status === "error" ? "Couldn't load projects from GitHub" : "More coming soon"}
        </h2>
        <p className="max-w-xs text-sm text-gray-400">
          {state.status === "error" ? `${state.message} Meanwhile, browse` : "In the meantime, browse"} all my
          repositories on{" "}
          <span className="text-accent group-hover:underline">GitHub</span>.
        </p>
      </a>
    );
  }

  return (
    <>
      {state.repos.map((repo) => (
        <RepoCard key={repo.id} repo={repo} />
      ))}
    </>
  );
}
