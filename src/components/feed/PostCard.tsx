"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, type ReactNode } from "react";
import { api, timeAgo, type Me, type Post } from "@/lib/feed";

export function Avatar({ name, src, size = "size-10" }: { name: string; src: string | null; size?: string }) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${size} shrink-0 rounded-full bg-ink-700 object-cover`}
      />
    );
  }
  return (
    <span className={`${size} grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent/80 to-accent-strong font-bold text-ink-950`}>
      {name.trim()[0]?.toUpperCase() ?? "?"}
    </span>
  );
}

/** Plain text with http(s) links made clickable. Never renders HTML from the post. */
function Body({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /https?:\/\/[^\s<>"']+[^\s<>"'.,!?;:)\]]/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    parts.push(text.slice(last, m.index));
    parts.push(
      <a
        key={m.index}
        href={m[0]}
        target="_blank"
        rel="noopener noreferrer nofollow ugc"
        onClick={(e) => e.stopPropagation()}
        className="break-all text-accent hover:underline"
      >
        {m[0].replace(/^https?:\/\//, "")}
      </a>,
    );
    last = (m.index ?? 0) + m[0].length;
  }
  parts.push(text.slice(last));
  return <p className="whitespace-pre-wrap break-words leading-relaxed text-gray-200">{parts}</p>;
}

function Images({ images, onOpen }: { images: Post["images"]; onOpen: (i: number) => void }) {
  if (!images.length) return null;
  const single = images.length === 1;
  return (
    <div className={`mt-3 grid gap-1.5 overflow-hidden rounded-2xl border border-white/10 ${single ? "" : "grid-cols-2"}`}>
      {images.map((img, i) => (
        <button
          key={img.url}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(i);
          }}
          className={`relative block overflow-hidden bg-ink-950 ${images.length === 3 && i === 0 ? "row-span-2" : ""}`}
        >
          <img
            src={img.url}
            alt=""
            loading="lazy"
            className={`w-full object-cover transition-transform duration-500 hover:scale-[1.03] ${
              single ? "max-h-[32rem]" : "aspect-square h-full"
            }`}
            style={single ? { aspectRatio: `${img.width} / ${img.height}` } : undefined}
          />
        </button>
      ))}
    </div>
  );
}

const Icon = {
  reply: <path d="M3 11.5a8.5 8.5 0 1 1 3.8 7.1L3 20l1.4-3.6A8.4 8.4 0 0 1 3 11.5Z" />,
  heart: <path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9Z" />,
  share: <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />,
  dots: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" />,
};
const Svg = ({ children, filled = false }: { children: ReactNode; filled?: boolean }) => (
  <svg viewBox="0 0 24 24" className="size-[18px]" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

type Props = {
  post: Post;
  me: Me | null;
  big?: boolean;
  onOpen?: () => void;
  onDeleted?: () => void;
  onNeedLogin: () => void;
  onImage: (images: Post["images"], i: number) => void;
};

export default function PostCard({ post, me, big = false, onOpen, onDeleted, onNeedLogin, onImage }: Props) {
  const [liked, setLiked] = useState(post.liked);
  const [likes, setLikes] = useState(post.likeCount);
  const [pop, setPop] = useState(false);
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function toggleLike(e: React.MouseEvent) {
    e.stopPropagation();
    if (!me) return onNeedLogin();
    const next = !liked;
    setLiked(next);
    setLikes((n) => n + (next ? 1 : -1));
    if (next) {
      setPop(true);
      setTimeout(() => setPop(false), 450);
    }
    try {
      const r = await api.like(post.id, next);
      setLiked(r.liked);
      setLikes(r.likeCount);
    } catch (err) {
      setLiked(!next);
      setLikes((n) => n + (next ? -1 : 1));
      setError((err as Error).message);
    }
  }

  async function share(e: React.MouseEvent) {
    e.stopPropagation();
    const url = `${window.location.origin}${window.location.pathname}?post=${post.id}`;
    try {
      if (navigator.share) await navigator.share({ url, title: `${post.author.name} on Darrel's feed` });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }
    } catch {
      /* closed the share sheet */
    }
  }

  async function remove() {
    setMenu(false);
    if (!confirm("Delete this post? This can't be undone.")) return;
    try {
      await api.remove(post.id);
      onDeleted?.();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function ban() {
    setMenu(false);
    if (!confirm(`Ban @${post.author.handle}? Their posts will be hidden and they'll be signed out.`)) return;
    try {
      await api.ban(post.author.id);
      onDeleted?.();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const canBan = me?.admin && me.id !== post.author.id;

  return (
    <article
      onClick={onOpen}
      className={`feed-post group/post relative flex gap-3 px-4 py-4 sm:px-6 ${onOpen ? "cursor-pointer transition-colors hover:bg-white/[0.02]" : ""}`}
    >
      <Avatar name={post.author.name} src={post.author.avatar} size={big ? "size-12" : "size-10"} />
      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-1.5 text-sm">
          <span className="truncate font-semibold text-white">{post.author.name}</span>
          <span className="truncate text-gray-500">@{post.author.handle}</span>
          <span className="text-gray-600">·</span>
          <time dateTime={post.createdAt} title={new Date(post.createdAt).toLocaleString()} className="shrink-0 text-gray-500">
            {timeAgo(post.createdAt)}
          </time>
          {(post.canDelete || canBan) && (
            <div className="relative ml-auto">
              <button
                type="button"
                aria-label="More"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenu((v) => !v);
                }}
                className="grid size-8 place-items-center rounded-full text-gray-500 hover:bg-white/5 hover:text-white"
              >
                <Svg>{Icon.dots}</Svg>
              </button>
              {menu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-9 z-20 min-w-36 overflow-hidden rounded-xl border border-white/10 bg-ink-950 py-1 text-sm shadow-xl"
                >
                  {post.canDelete && (
                    <button type="button" onClick={remove} className="block w-full px-4 py-2 text-left text-red-400 hover:bg-white/5">
                      Delete
                    </button>
                  )}
                  {canBan && (
                    <button type="button" onClick={ban} className="block w-full px-4 py-2 text-left text-red-400 hover:bg-white/5">
                      Ban @{post.author.handle}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </header>

        {post.body && (
          <div className={`mt-1 ${big ? "text-lg" : ""}`}>
            <Body text={post.body} />
          </div>
        )}
        <Images images={post.images} onOpen={(i) => onImage(post.images, i)} />

        <div className="-ml-2 mt-2 flex items-center gap-1 text-sm text-gray-500">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen?.();
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 transition-colors hover:bg-sky-400/10 hover:text-sky-400"
            aria-label="Replies"
          >
            <Svg>{Icon.reply}</Svg>
            {post.replyCount > 0 && post.replyCount}
          </button>
          <button
            type="button"
            onClick={toggleLike}
            aria-pressed={liked}
            aria-label={liked ? "Unlike" : "Like"}
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 transition-colors hover:bg-pink-500/10 hover:text-pink-400 ${liked ? "text-pink-500" : ""}`}
          >
            <span className={pop ? "like-pop" : ""}>
              <Svg filled={liked}>{Icon.heart}</Svg>
            </span>
            {likes > 0 && <span className="tabular-nums">{likes}</span>}
          </button>
          <button
            type="button"
            onClick={share}
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 transition-colors hover:bg-emerald-400/10 hover:text-emerald-400"
            aria-label="Share"
          >
            <Svg>{Icon.share}</Svg>
            {copied && <span className="text-xs">Link copied</span>}
          </button>
        </div>
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      </div>
    </article>
  );
}
