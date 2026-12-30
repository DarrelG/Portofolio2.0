"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { api, type Me, type Post } from "@/lib/feed";
import { Avatar } from "./PostCard";

const MAX = 500;
const MAX_IMAGES = 4;
const MAX_BYTES = 5 * 1024 * 1024;

type Props = {
  me: Me;
  parentId?: number;
  placeholder?: string;
  onPosted: (post: Post) => void;
  autoFocus?: boolean;
};

export default function Composer({ me, parentId, placeholder = "What's new?", onPosted, autoFocus }: Props) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<{ file: File; url: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  const count = [...text].length;
  const left = MAX - count;
  const canPost = !busy && left >= 0 && (text.trim().length > 0 || files.length > 0);

  // Grow with the text
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [text]);

  // Free preview URLs
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), [files]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    setError("");
    const room = MAX_IMAGES - files.length;
    const picked = [...list].filter((f) => f.type.startsWith("image/"));
    const tooBig = picked.find((f) => f.size > MAX_BYTES);
    if (tooBig) setError(`"${tooBig.name}" is larger than 5 MB.`);
    if (picked.length > room) setError(`Up to ${MAX_IMAGES} pictures per post.`);
    const ok = picked.filter((f) => f.size <= MAX_BYTES).slice(0, room);
    setFiles((cur) => [...cur, ...ok.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  }

  async function submit() {
    if (!canPost) return;
    setBusy(true);
    setError("");
    try {
      const { post } = await api.create(text.trim(), files.map((f) => f.file), parentId);
      setText("");
      setFiles([]);
      onPosted(post);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // Ring that fills up as the limit gets close
  const pct = Math.min(1, count / MAX);
  const C = 2 * Math.PI * 9;

  return (
    <div className="flex gap-3 px-4 py-4 sm:px-6">
      <Avatar name={me.name} src={me.avatar} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">
          {me.name} <span className="font-normal text-gray-500">@{me.handle}</span>
        </p>
        <textarea
          ref={area}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submit();
          }}
          onPaste={(e) => e.clipboardData.files.length && addFiles(e.clipboardData.files)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          rows={1}
          className="mt-1 block max-h-80 w-full resize-none bg-transparent text-base text-gray-100 placeholder:text-gray-600 focus:outline-none"
        />

        {files.length > 0 && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {files.map((f, i) => (
              <div key={f.url} className="feed-thumb relative shrink-0">
                <img src={f.url} alt="" className="size-24 rounded-xl border border-white/10 object-cover" />
                <button
                  type="button"
                  aria-label="Remove picture"
                  onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))}
                  className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/70 text-xs text-white hover:bg-black"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => picker.current?.click()}
            disabled={files.length >= MAX_IMAGES}
            className="grid size-9 place-items-center rounded-full text-accent transition-colors hover:bg-accent/10 disabled:opacity-30"
            aria-label="Add pictures"
            title="Add pictures (up to 4)"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <circle cx="9" cy="10" r="1.8" />
              <path d="m21 16-5-5-9 9" />
            </svg>
          </button>
          <input ref={picker} type="file" accept="image/*" multiple hidden onChange={(e) => (addFiles(e.target.files), (e.target.value = ""))} />

          <span className="ml-auto flex items-center gap-3">
            {count > 0 && (
              <span className="relative grid size-6 place-items-center" title={`${left} characters left`}>
                <svg viewBox="0 0 22 22" className="absolute inset-0 -rotate-90">
                  <circle cx="11" cy="11" r="9" fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="2" />
                  <circle
                    cx="11"
                    cy="11"
                    r="9"
                    fill="none"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className={`transition-[stroke-dashoffset] ${left < 0 ? "stroke-red-500" : left <= 20 ? "stroke-amber-400" : "stroke-accent"}`}
                    strokeDasharray={C}
                    strokeDashoffset={C * (1 - pct)}
                  />
                </svg>
                {left <= 20 && <span className={`text-[9px] tabular-nums ${left < 0 ? "text-red-400" : "text-gray-400"}`}>{left}</span>}
              </span>
            )}
            <button
              type="button"
              onClick={submit}
              disabled={!canPost}
              className="rounded-full bg-accent px-5 py-1.5 text-sm font-semibold text-ink-950 transition-all hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy ? "Posting…" : parentId ? "Reply" : "Post"}
            </button>
          </span>
        </div>
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      </div>
    </div>
  );
}
