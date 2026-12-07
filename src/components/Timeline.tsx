import type { TimelineItem } from "@/lib/site";
import Reveal from "./Reveal";

export default function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative space-y-6 border-l border-white/10 pl-8 sm:pl-10">
      {items.map((item, i) => (
        <Reveal as="li" key={`${item.org}-${item.period}`} delay={i * 120} className="relative">
          {/* Dot on the line */}
          <span
            className={`absolute -left-[calc(2rem+5px)] top-7 size-2.5 rounded-full ring-4 ring-ink-800 sm:-left-[calc(2.5rem+5px)] ${
              item.current ? "bg-accent" : "bg-gray-500"
            }`}
            aria-hidden="true"
          >
            {item.current && <span className="absolute inset-0 animate-ping rounded-full bg-accent/60" />}
          </span>

          <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-6 backdrop-blur transition-colors hover:border-accent/30 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p className="text-sm text-accent">{item.period}</p>
              <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-xs text-gray-400">
                {item.type}
              </span>
            </div>
            <h3 className="mt-3 text-xl font-bold text-white">{item.title}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
              <p className="text-gray-400">{item.org}</p>
              {item.badge && (
                <span className="rounded-md border border-accent/30 bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">
                  {item.badge}
                </span>
              )}
            </div>

            {item.points.length > 0 && (
              <ul className="mt-4 space-y-2 text-gray-300">
                {item.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-2.5 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            )}

            {item.tags && item.tags.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {item.tags.map((t) => (
                  <li key={t} className="rounded-md bg-white/5 px-2.5 py-1 text-xs text-gray-300">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>
      ))}
    </ol>
  );
}
