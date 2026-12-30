"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";

export type Shot = {
  src: string;
  alt: string;
  /** Short caption shown on the chip under the stack */
  label: string;
};

type Props = {
  shots: Shot[];
  /** ms between automatic swaps; 0 disables auto-play */
  interval?: number;
  className?: string;
};

/**
 * Where each card sits in the stack, by depth (0 = front).
 * Positions are % of the stage; the stage keeps a fixed aspect ratio so the
 * 16:9 cards always overlap the same way at every width.
 */
const SLOTS = [
  { left: 0, top: 0, width: 76, z: 30, depth: 10, tilt: 0 },
  { left: 40, top: 36, width: 60, z: 20, depth: 26, tilt: 1.5 },
  { left: 3, top: 56, width: 42, z: 25, depth: 40, tilt: -2 },
];

/**
 * Overlapping screenshot collage. The front card is the focus. A click on a
 * card behind brings it to the front, and the rest move back one place. It
 * swaps on its own until hovered or focused, leans with the pointer, and opens
 * the front card full size on click.
 */
export default function ShotStack({ shots, interval = 5000, className = "" }: Props) {
  const n = Math.min(shots.length, SLOTS.length);
  const [front, setFront] = useState(0);
  const [paused, setPaused] = useState(false);
  const [zoomed, setZoomed] = useState<number | null>(null);
  const [reduced, setReduced] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  // depth of shot i given which shot is at the front
  const depthOf = (i: number) => (i - front + n) % n;
  const next = useCallback(() => setFront((f) => (f + 1) % n), [n]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // One swap per timeout: `front` in the deps restarts the countdown after a
  // manual pick, so a picked card gets its full time at the front.
  useEffect(() => {
    if (!interval || paused || reduced || zoomed !== null || n < 2) return;
    const t = setTimeout(next, interval);
    return () => clearTimeout(t);
  }, [interval, paused, reduced, zoomed, next, n, front]);

  // Lightbox: Esc closes, arrows step through
  useEffect(() => {
    if (zoomed === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomed(null);
      if (e.key === "ArrowRight") setZoomed((z) => (z === null ? z : (z + 1) % n));
      if (e.key === "ArrowLeft") setZoomed((z) => (z === null ? z : (z - 1 + n) % n));
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [zoomed, n]);

  // Pointer lean: written to CSS variables, so React does not re-render on every move
  const onMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== "mouse" || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    stage.current.style.setProperty("--mx", `${((e.clientX - r.left) / r.width - 0.5).toFixed(3)}`);
    stage.current.style.setProperty("--my", `${((e.clientY - r.top) / r.height - 0.5).toFixed(3)}`);
  };
  const onLeave = () => {
    setPaused(false);
    stage.current?.style.setProperty("--mx", "0");
    stage.current?.style.setProperty("--my", "0");
  };

  const activate = (i: number) => (depthOf(i) === 0 ? setZoomed(i) : setFront(i));

  return (
    <div className={className}>
      <div
        ref={stage}
        className="relative aspect-[100/72] w-full [--mx:0] [--my:0]"
        onPointerEnter={() => setPaused(true)}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {/* glow that follows the front card */}
        <div
          className="pointer-events-none absolute -inset-8 -z-10 rounded-[3rem] bg-accent/10 blur-3xl"
          aria-hidden="true"
        />

        {shots.slice(0, n).map((shot, i) => {
          const d = depthOf(i);
          const s = SLOTS[d];
          const isFront = d === 0;
          return (
            <button
              key={shot.src}
              type="button"
              onClick={() => activate(i)}
              aria-label={isFront ? `Enlarge: ${shot.label}` : `Show ${shot.label}`}
              className="group/shot absolute block cursor-pointer rounded-xl text-left outline-none transition-[left,top,width] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
              style={{ left: `${s.left}%`, top: `${s.top}%`, width: `${s.width}%`, zIndex: s.z }}
            >
              {/* lean layer: moves with the pointer, deeper cards move further */}
              <span
                className="block transition-transform duration-300 ease-out"
                style={{
                  transform: `translate3d(calc(var(--mx) * ${s.depth}px), calc(var(--my) * ${s.depth}px), 0) rotate(${s.tilt}deg)`,
                }}
              >
                <span
                  className={`relative block overflow-hidden rounded-xl border shadow-2xl shadow-black/60 transition-[border-color,filter,transform] duration-500 ${
                    isFront
                      ? "border-white/15"
                      : "border-white/10 brightness-[0.7] group-hover/shot:-translate-y-2 group-hover/shot:border-accent/50 group-hover/shot:brightness-100"
                  }`}
                >
                  {/* window chrome */}
                  <span className="flex items-center gap-1.5 border-b border-white/5 bg-ink-950 px-3 py-2">
                    <span className="size-2 rounded-full bg-[#ff5f57]" />
                    <span className="size-2 rounded-full bg-[#febc2e]" />
                    <span className="size-2 rounded-full bg-[#28c840]" />
                    <span className="ml-2 truncate text-[10px] text-gray-500">{shot.label}</span>
                  </span>
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                    className={`aspect-video w-full bg-ink-950 object-cover object-top transition-transform duration-700 ${
                      isFront ? "group-hover/shot:scale-[1.03]" : ""
                    }`}
                  />
                  {isFront && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-ink-950/80 px-3 py-1 text-[11px] text-gray-300 opacity-0 backdrop-blur transition-opacity group-hover/shot:opacity-100">
                      Click to enlarge
                    </span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Chips: say what each picture is, and jump to it */}
      <div className="relative z-40 mt-8 flex flex-wrap items-center gap-2" role="tablist" aria-label="Screenshots">
        {shots.slice(0, n).map((shot, i) => {
          const on = depthOf(i) === 0;
          return (
            <button
              key={shot.src}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setFront(i)}
              className={`relative overflow-hidden rounded-full border px-3 py-1 text-xs transition-colors ${
                on ? "border-accent/50 text-accent" : "border-white/10 text-gray-400 hover:border-white/30 hover:text-white"
              }`}
            >
              {shot.label}
              {/* time until the next swap */}
              {on && interval > 0 && !reduced && (
                <span
                  key={`${front}-${paused}`}
                  className="absolute inset-x-0 bottom-0 h-px origin-left bg-accent"
                  style={{
                    animation: `shotstack-progress ${interval}ms linear forwards`,
                    animationPlayState: paused || zoomed !== null ? "paused" : "running",
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Lightbox */}
      {zoomed !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={shots[zoomed].alt}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-black/85 p-4 backdrop-blur-sm sm:p-10"
          onClick={() => setZoomed(null)}
        >
          <img
            src={shots[zoomed].src}
            alt={shots[zoomed].alt}
            className="max-h-[82vh] w-auto max-w-full rounded-xl border border-white/10 shadow-2xl"
            onClick={(e) => {
              e.stopPropagation();
              setZoomed((zoomed + 1) % n);
            }}
          />
          <p className="text-sm text-gray-400">
            {shots[zoomed].label} <span className="text-gray-600">· {zoomed + 1} / {n} · click image for next · Esc to close</span>
          </p>
          <button
            type="button"
            onClick={() => setZoomed(null)}
            className="absolute right-4 top-4 rounded-full border border-white/15 px-3 py-1 text-sm text-gray-300 hover:bg-white/10"
          >
            Close ✕
          </button>
        </div>
      )}
    </div>
  );
}
