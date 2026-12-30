"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { fetchRepos, prettyName } from "./GitHubProjects";
import { asset, education, experience, featured, site, techStack } from "@/lib/site";

/* ───────────── Content helpers ───────────── */

type Out = ReactNode | Promise<ReactNode>;
type Command = { desc: string; usage?: string; hidden?: boolean; run: (args: string[]) => Out };
type Entry = { id: number; cmd?: string; out?: ReactNode };

const CODING_SINCE = 2020;
const current = experience.find((e) => e.current) ?? experience[0];

const projects = [
  { key: "central-servers", name: featured.name, kind: featured.kind, desc: featured.tagline, url: featured.source },
  {
    key: "impacthub",
    name: "ImpactHub",
    kind: "College Project",
    desc: "Find volunteer events, as a participant or an organizer.",
    url: "/MyProject/",
  },
];

const skills: [string, string[]][] = [
  ["Backend", ["Ruby on Rails", ".NET / C#", "REST APIs", "Rust"]],
  ["Frontend", ["Next.js", "Tailwind CSS", "Bootstrap", "SCSS", "JavaScript"]],
  ["Data", ["PostgreSQL", "SQL Server", "Supabase", "Drizzle ORM"]],
  ["Desktop", ["Tauri 2", "russh (SSH)", "xterm.js"]],
  ["Tooling", ["Git / GitLab", "GitHub Actions", "Errbit", "Vercel"]],
];

const files: Record<string, string> = {
  "about.txt": "about",
  "skills.md": "skills",
  "experience.log": "experience",
  "contact.md": "contact",
};

const pages: Record<string, string> = {
  "~": "/",
  home: "/",
  "..": "/",
  story: "/MyStory/",
  projects: "/MyProject/",
};

const ASCII = String.raw` ____   ____
|  _ \ / ___|
| | | | |  _
| |_| | |_| |
|____/ \____|`;

const openUrl = (url: string) => window.open(url, "_blank", "noopener,noreferrer");

/* ───────────── Small output pieces ───────────── */

const Prompt = () => (
  <span className="shrink-0 select-none">
    <span className="text-emerald-400">darrel@portfolio</span>
    <span className="text-gray-500">:</span>
    <span className="text-sky-400">~</span>
    <span className="text-gray-500">$</span>
  </span>
);

const Heading = ({ children }: { children: ReactNode }) => (
  <p className="mb-2 font-semibold text-accent">{children}</p>
);

const Row = ({ k, children }: { k: string; children: ReactNode }) => (
  <div className="grid grid-cols-[7.5rem_1fr] gap-3 sm:grid-cols-[9rem_1fr]">
    <span className="text-accent">{k}</span>
    <span className="text-gray-300">{children}</span>
  </div>
);

/* ───────────── Terminal ───────────── */

export default function Terminal() {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(true); // true while the intro types itself
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number | null>(null);
  const nextId = useRef(0);
  const skipIntro = useRef(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const push = useCallback((e: Omit<Entry, "id">) => {
    const id = nextId.current++;
    setEntries((all) => [...all, { ...e, id }]);
    return id;
  }, []);

  // A clickable command inside output: runs it as if typed
  const Cmd = ({ name, children }: { name: string; children?: ReactNode }) => (
    <button
      type="button"
      onClick={() => execute(name)}
      className="text-sky-400 underline decoration-sky-400/30 underline-offset-4 transition-colors hover:text-sky-300 hover:decoration-sky-300"
    >
      {children ?? name}
    </button>
  );

  /* Each command returns what to print. Defined in render so they can use <Cmd />. */
  const commands: Record<string, Command> = {
    help: {
      desc: "List the commands",
      run: () => (
        <div>
          <Heading>Available commands</Heading>
          <div className="space-y-1">
            {Object.entries(commands)
              .filter(([, c]) => !c.hidden)
              .map(([name, c]) => (
                <div key={name} className="grid grid-cols-[7.5rem_1fr] gap-3 sm:grid-cols-[9rem_1fr]">
                  <span>
                    <Cmd name={name} />
                  </span>
                  <span className="text-gray-400">
                    {c.desc}
                    {c.usage && <span className="text-gray-600"> · {c.usage}</span>}
                  </span>
                </div>
              ))}
          </div>
          <p className="mt-3 text-gray-500">
            Tip: <kbd className="text-gray-300">Tab</kbd> completes, <kbd className="text-gray-300">↑ ↓</kbd> walks
            through history, <kbd className="text-gray-300">Ctrl+L</kbd> clears.
          </p>
        </div>
      ),
    },
    about: {
      desc: "Who I am",
      run: () => (
        <div className="max-w-2xl space-y-2 text-gray-300">
          <Heading>Hi, I&apos;m {site.name}.</Heading>
          <p>
            {site.role} based in {site.location}. I&apos;ve been programming since {CODING_SINCE} and I study Computer
            Science (Software Engineering) at BINUS University.
          </p>
          <p>
            Right now I&apos;m a <span className="text-white">{current.title}</span> at{" "}
            <span className="text-white">{current.org}</span>, working on Rails apps used across the company.
          </p>
          <p className="text-gray-500">
            Next: <Cmd name="projects" />, <Cmd name="skills" /> or <Cmd name="experience" />.
          </p>
        </div>
      ),
    },
    neofetch: {
      desc: "System info, but it's me",
      run: () => {
        const years = new Date().getFullYear() - CODING_SINCE;
        return (
          <div className="flex flex-col gap-6 sm:flex-row sm:gap-10">
            <pre className="text-accent leading-tight">{ASCII}</pre>
            <div className="space-y-0.5">
              <p>
                <span className="text-emerald-400">darrel</span>
                <span className="text-gray-500">@</span>
                <span className="text-emerald-400">portfolio</span>
              </p>
              <p className="text-gray-600">─────────────────</p>
              <Row k="OS">Software Engineer</Row>
              <Row k="Host">{site.location}</Row>
              <Row k="Uptime">{years}+ years of coding</Row>
              <Row k="Role">{current.title}</Row>
              <Row k="Kernel">Computer Science @ BINUS</Row>
              <Row k="Shell">darrel.sh</Row>
              <Row k="Packages">{featured.stack.slice(0, 3).join(", ")}, Rails, .NET</Row>
              <div className="flex gap-1.5 pt-2" aria-hidden="true">
                {["bg-red-400", "bg-amber-300", "bg-emerald-400", "bg-sky-400", "bg-violet-400", "bg-pink-400"].map((c) => (
                  <span key={c} className={`h-3 w-6 rounded-sm ${c}`} />
                ))}
              </div>
            </div>
          </div>
        );
      },
    },
    projects: {
      desc: "Things I've built",
      usage: "open <n>",
      run: () => (
        <div>
          <Heading>Projects</Heading>
          <div className="space-y-2">
            {projects.map((p, i) => (
              <div key={p.key} className="flex gap-3">
                <span className="text-gray-600">[{i + 1}]</span>
                <div>
                  <Cmd name={`open ${i + 1}`}>{p.name}</Cmd>{" "}
                  <span className="text-gray-600">· {p.kind}</span>
                  <p className="text-gray-400">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-gray-500">
            Live from GitHub: <Cmd name="repos" />. The full page: <Cmd name="cd projects" />.
          </p>
        </div>
      ),
    },
    open: {
      desc: "Open a project",
      usage: "open 1",
      hidden: true,
      run: ([arg]) => {
        const p = projects[Number(arg) - 1] ?? projects.find((x) => x.key === arg?.toLowerCase());
        if (!p) return <span className="text-red-400">open: no project &quot;{arg ?? ""}&quot;. Try <Cmd name="projects" />.</span>;
        if (p.url.startsWith("/")) router.push(p.url);
        else openUrl(p.url);
        return <span className="text-gray-400">Opening {p.name}…</span>;
      },
    },
    repos: {
      desc: "My public repos, live from GitHub",
      run: async () => {
        try {
          const repos = await fetchRepos();
          if (!repos.length) return <span className="text-gray-400">No tagged repos yet.</span>;
          return (
            <div>
              <Heading>github.com/{site.socials.github.split("/").pop()}</Heading>
              <div className="space-y-1">
                {repos.map((r) => (
                  <div key={r.id} className="grid grid-cols-[minmax(0,12rem)_1fr] gap-3">
                    <a href={r.html_url} target="_blank" rel="noopener noreferrer" className="truncate text-sky-400 hover:text-sky-300">
                      {prettyName(r.name)}
                    </a>
                    <span className="truncate text-gray-400">
                      {r.language && <span className="text-gray-600">{r.language} · </span>}
                      {r.description ?? "No description"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        } catch (e) {
          return <span className="text-red-400">repos: {(e as Error).message}</span>;
        }
      },
    },
    skills: {
      desc: "Tech I work with",
      run: () => (
        <div>
          <Heading>Skills</Heading>
          <div className="space-y-1">
            {skills.map(([group, items]) => (
              <Row key={group} k={group}>
                {items.join("  ·  ")}
              </Row>
            ))}
          </div>
        </div>
      ),
    },
    experience: {
      desc: "Where I've worked",
      run: () => (
        <div className="space-y-4">
          {experience.map((e) => (
            <div key={e.org}>
              <p>
                <span className="text-white">{e.title}</span> <span className="text-gray-500">@</span>{" "}
                <span className="text-accent">{e.org}</span>
              </p>
              <p className="text-gray-500">
                {e.period} · {e.type}
                {e.current && <span className="ml-2 text-emerald-400">● now</span>}
              </p>
              <ul className="mt-1 max-w-3xl space-y-0.5 text-gray-400">
                {e.points.slice(0, 2).map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className="text-gray-600">-</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="text-gray-500">
            The whole story: <Cmd name="cd story" />
          </p>
        </div>
      ),
    },
    education: {
      desc: "Where I study",
      run: () => (
        <div className="space-y-3">
          {education.map((e) => (
            <div key={e.org}>
              <p>
                <span className="text-white">{e.title}</span>
              </p>
              <p className="text-gray-500">
                <span className="text-accent">{e.org}</span> · {e.period}
                {e.badge && <span className="ml-2 text-emerald-400">{e.badge}</span>}
              </p>
            </div>
          ))}
        </div>
      ),
    },
    contact: {
      desc: "How to reach me",
      run: () => (
        <div className="space-y-1">
          <Row k="email">
            <a href={`mailto:${site.email}`} className="text-sky-400 hover:text-sky-300">
              {site.email}
            </a>
          </Row>
          <Row k="github">
            <Cmd name="github">{site.socials.github.replace("https://", "")}</Cmd>
          </Row>
          <Row k="linkedin">
            <Cmd name="linkedin">linkedin.com/in/darrel-gautama</Cmd>
          </Row>
          <Row k="instagram">
            <a href={site.socials.instagram} target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:text-sky-300">
              @{site.socials.instagram.split("/").filter(Boolean).pop()}
            </a>
          </Row>
        </div>
      ),
    },
    github: { desc: "Open my GitHub", run: () => (openUrl(site.socials.github), <span className="text-gray-400">Opening GitHub…</span>) },
    linkedin: { desc: "Open my LinkedIn", run: () => (openUrl(site.socials.linkedin), <span className="text-gray-400">Opening LinkedIn…</span>) },
    resume: { desc: "Download my CV", run: () => (openUrl(asset(site.resume)), <span className="text-gray-400">Opening resume.pdf…</span>) },
    ls: {
      desc: "List files",
      run: () => (
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          {Object.keys(files).map((f) => (
            <Cmd key={f} name={`cat ${f}`}>
              {f}
            </Cmd>
          ))}
          <span className="text-gray-500">resume.pdf</span>
        </div>
      ),
    },
    cat: {
      desc: "Print a file",
      usage: "cat about.txt",
      hidden: true,
      run: ([f]) => {
        if (f === "resume.pdf") return commands.resume.run([]);
        const target = f && files[f];
        return target ? commands[target].run([]) : <span className="text-red-400">cat: {f ?? ""}: No such file. Try <Cmd name="ls" />.</span>;
      },
    },
    cd: {
      desc: "Go to a page",
      usage: "cd story | projects | ~",
      run: ([to = "~"]) => {
        const href = pages[to.replace(/\/$/, "")];
        if (!href) return <span className="text-red-400">cd: {to}: No such page. Try home, story or projects.</span>;
        router.push(href);
        return <span className="text-gray-400">Going to {href}…</span>;
      },
    },
    whoami: { desc: "Print the user", hidden: true, run: () => <span>visitor <span className="text-gray-500">(but you can call me darrel)</span></span> },
    pwd: { desc: "Where am I", hidden: true, run: () => "/home/darrel/portfolio" },
    date: { desc: "Today's date", hidden: true, run: () => new Date().toString() },
    echo: { desc: "Repeat after me", hidden: true, run: (args) => args.join(" ") },
    history: {
      desc: "Commands you've run",
      hidden: true,
      run: () => (
        <div>
          {history.map((h, i) => (
            <div key={i}>
              <span className="mr-3 text-gray-600">{String(i + 1).padStart(3)}</span>
              {h}
            </div>
          ))}
        </div>
      ),
    },
    stack: { desc: "What this site is built with", hidden: true, run: () => techStack.slice(0, 3).join(" + ") + " + a little TypeScript shell" },
    sudo: { desc: "", hidden: true, run: () => <span className="text-red-400">darrel is not in the sudoers file. This incident will be reported.</span> },
    rm: { desc: "", hidden: true, run: () => <span className="text-amber-300">Nice try.</span> },
    exit: { desc: "", hidden: true, run: () => <span>There is no exit. Try <Cmd name="cd ~" /> instead.</span> },
    hire: { desc: "", hidden: true, run: () => (window.open(`mailto:${site.email}?subject=${encodeURIComponent("Let's work together")}`), <span className="text-emerald-400">Great choice. Opening your mail app…</span>) },
    clear: { desc: "Clear the screen", run: () => null },
  };

  function execute(raw: string) {
    const line = raw.trim();
    setInput("");
    setHistIdx(null);
    if (!line) {
      push({ cmd: "" });
      return;
    }
    setHistory((h) => (h[h.length - 1] === line ? h : [...h, line]));
    const [name, ...args] = line.split(/\s+/);
    const cmd = commands[name.toLowerCase()];
    if (name.toLowerCase() === "clear") {
      setEntries([]);
      return;
    }
    if (!cmd) {
      push({
        cmd: line,
        out: (
          <span>
            <span className="text-red-400">command not found: {name}</span>
            <span className="text-gray-500">. Type </span>
            <Cmd name="help" />
            <span className="text-gray-500"> to see what I can do.</span>
          </span>
        ),
      });
      return;
    }
    const out = cmd.run(args);
    if (out instanceof Promise) {
      const id = push({ cmd: line, out: <span className="animate-pulse text-gray-500">fetching…</span> });
      out.then((o) => setEntries((all) => all.map((e) => (e.id === id ? { ...e, out: o } : e))));
    } else {
      push({ cmd: line, out });
    }
  }

  /* Tab completion for commands and their arguments */
  function complete() {
    const parts = input.split(/\s+/);
    const visible = Object.keys(commands).filter((c) => !commands[c].hidden || ["cat", "open", "cd"].includes(c));
    let pool: string[];
    let prefix: string;
    if (parts.length <= 1) {
      pool = visible;
      prefix = parts[0] ?? "";
    } else {
      const c = parts[0].toLowerCase();
      pool = c === "cat" ? [...Object.keys(files), "resume.pdf"] : c === "cd" ? ["home", "story", "projects", "~"] : c === "open" ? projects.map((p) => p.key) : [];
      prefix = parts[parts.length - 1];
    }
    const matches = pool.filter((p) => p.startsWith(prefix.toLowerCase()));
    if (matches.length === 1) {
      parts[parts.length - 1] = matches[0];
      setInput(parts.join(" ") + (parts.length === 1 ? " " : ""));
    } else if (matches.length > 1) {
      push({ cmd: input, out: <span className="text-gray-400">{matches.join("   ")}</span> });
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (busy) {
      e.preventDefault();
      skipIntro.current = true;
      return;
    }
    if (e.key === "Enter") execute(input);
    else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const i = histIdx === null ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(i);
      setInput(history[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === null) return;
      const i = histIdx + 1;
      if (i >= history.length) {
        setHistIdx(null);
        setInput("");
      } else {
        setHistIdx(i);
        setInput(history[i]);
      }
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) {
      e.preventDefault();
      setEntries([]);
    } else if (e.key.toLowerCase() === "c" && e.ctrlKey && !window.getSelection()?.toString()) {
      push({ cmd: `${input}^C` });
      setInput("");
    }
  }

  /* Intro: types `neofetch` and `help` by itself. Any key skips the typing. */
  const executeRef = useRef(execute);
  executeRef.current = execute;
  useEffect(() => {
    let cancelled = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) skipIntro.current = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, skipIntro.current ? 0 : ms));
    (async () => {
      await wait(500);
      for (const cmd of ["neofetch", "help"]) {
        for (let i = 1; i <= cmd.length && !cancelled; i++) {
          setInput(cmd.slice(0, i));
          await wait(70 + Math.random() * 60);
        }
        await wait(250);
        if (cancelled) return;
        executeRef.current(cmd);
        await wait(500);
      }
      if (!cancelled) setBusy(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the newest output in view (scrolls the terminal, not the page)
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [entries]);

  const focusInput = () => {
    if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <div>
      <div className="terminal-glow overflow-hidden rounded-2xl border border-white/10 bg-[#14151c]">
        {/* title bar */}
        <div className="flex items-center gap-2 border-b border-white/5 bg-ink-950 px-4 py-3">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
          <span className="ml-3 font-mono text-xs text-gray-400">darrel@portfolio: ~</span>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-400">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
            ONLINE
          </span>
        </div>

        {/* body */}
        <div
          ref={bodyRef}
          onClick={focusInput}
          className="h-[min(68vh,38rem)] overflow-y-auto p-4 font-mono text-[13px] leading-relaxed text-gray-200 sm:p-6 sm:text-sm"
        >
          <p className="text-accent">Welcome to Darrel&apos;s interactive terminal.</p>
          <p className="text-gray-400">
            Type <span className="rounded bg-white/10 px-1.5 text-white">help</span> to see what it can do.
          </p>
          <p className="text-gray-600">Last login: {new Date().toDateString()} from portfolio-visitor</p>

          {entries.map((e) => (
            <div key={e.id} className="terminal-entry mt-4">
              {e.cmd !== undefined && (
                <div className="flex flex-wrap gap-x-2">
                  <Prompt />
                  <span className="break-all text-white">{e.cmd}</span>
                </div>
              )}
              {e.out !== undefined && e.out !== null && <div className="mt-1.5 break-words">{e.out}</div>}
            </div>
          ))}

          {/* input line */}
          <label className="mt-4 flex items-center gap-2">
            <Prompt />
            <span className="relative flex-1">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => !busy && setInput(e.target.value)}
                onKeyDown={onKeyDown}
                aria-label="Terminal command"
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                className="w-full bg-transparent text-base text-white caret-accent outline-none sm:text-sm"
                placeholder={busy ? "" : "type a command…"}
              />
            </span>
          </label>
        </div>
      </div>

      {/* quick commands, for visitors who'd rather click */}
      <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
        <span className="mr-1 text-gray-500">Try:</span>
        {["about", "projects", "skills", "experience", "repos", "contact"].map((c) => (
          <button
            key={c}
            type="button"
            disabled={busy}
            onClick={() => execute(c)}
            className="rounded-full border border-white/10 px-3 py-1 font-mono text-xs text-gray-300 transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent disabled:opacity-40"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
