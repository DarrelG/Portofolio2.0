"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import { api, FEED_API, signIn, takeAuthResult, token, type Me, type Post, type Providers } from "@/lib/feed";
import Composer from "./Composer";
import PostCard from "./PostCard";
import { GitHubIcon } from "../Icons";

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
    <path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.3-4.8 3.3-8.1Z" />
    <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23Z" />
    <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10l3.7-2.9Z" />
    <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4Z" />
  </svg>
);

type Lightbox = { images: Post["images"]; i: number } | null;

const postParam = () => {
  const v = new URLSearchParams(window.location.search).get("post");
  return v && /^\d+$/.test(v) ? Number(v) : null;
};

function SignInButtons({ providers }: { providers: Providers | null }) {
  if (!providers) return null;
  if (!providers.github && !providers.google) return <p className="text-sm text-gray-500">Sign-in is being set up. Check back soon.</p>;
  const cls =
    "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10";
  return (
    <div className="flex flex-wrap gap-2">
      {providers.github && (
        <button type="button" onClick={() => signIn("github")} className={cls}>
          <GitHubIcon className="size-4" /> Continue with GitHub
        </button>
      )}
      {providers.google && (
        <button type="button" onClick={() => signIn("google")} className={cls}>
          <GoogleIcon /> Continue with Google
        </button>
      )}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="flex animate-pulse gap-3 px-4 py-5 sm:px-6">
      <div className="size-10 rounded-full bg-white/10" />
      <div className="flex-1 space-y-2.5">
        <div className="h-3 w-40 rounded bg-white/10" />
        <div className="h-3 w-full rounded bg-white/5" />
        <div className="h-3 w-2/3 rounded bg-white/5" />
      </div>
    </div>
  );
}

export default function FeedApp() {
  const [me, setMe] = useState<Me | null>(null);
  const [providers, setProviders] = useState<Providers | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [nextBefore, setNextBefore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offline, setOffline] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fresh, setFresh] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [thread, setThread] = useState<{ post: Post; parent: Post | null; replies: Post[] } | null>(null);
  const [threadError, setThreadError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<Lightbox>(null);
  const [askLogin, setAskLogin] = useState(false);
  const topId = useRef<number | null>(null);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.feed();
      setPosts(r.posts);
      setNextBefore(r.nextBefore);
      topId.current = r.posts[0]?.id ?? null;
      setFresh(false);
      setOffline(null);
    } catch (e) {
      setOffline((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadThread = useCallback(async (id: number) => {
    setThread(null);
    setThreadError(null);
    try {
      setThread(await api.thread(id));
    } catch (e) {
      setThreadError((e as Error).message);
    }
  }, []);

  // First load: finish a sign-in redirect, then who am I, providers and the feed.
  useEffect(() => {
    const { error } = takeAuthResult();
    if (error) setNotice(error);
    if (!FEED_API) {
      setOffline("The feed isn't connected yet.");
      setLoading(false);
      return;
    }
    api.providers().then(setProviders).catch(() => {});
    if (token.get()) api.me().then((r) => setMe(r.user)).catch(() => {});
    loadFeed();
    const id = postParam();
    setOpenId(id);
    if (id) loadThread(id);
    const onPop = () => {
      const pid = postParam();
      setOpenId(pid);
      if (pid) loadThread(pid);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [loadFeed, loadThread]);

  // Every 30s (tab visible, on the feed): are there newer posts?
  useEffect(() => {
    if (offline || openId) return;
    const t = setInterval(async () => {
      if (document.hidden) return;
      try {
        const r = await api.feed();
        if (r.posts[0] && topId.current !== null && r.posts[0].id > topId.current) setFresh(true);
      } catch {
        /* quiet */
      }
    }, 30_000);
    return () => clearInterval(t);
  }, [offline, openId]);

  // Lightbox keys
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((l) => l && { ...l, i: (l.i + 1) % l.images.length });
      if (e.key === "ArrowLeft") setLightbox((l) => l && { ...l, i: (l.i - 1 + l.images.length) % l.images.length });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const open = (id: number) => {
    history.pushState(null, "", `?post=${id}`);
    setOpenId(id);
    loadThread(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const back = () => {
    history.pushState(null, "", window.location.pathname);
    setOpenId(null);
    setThread(null);
  };

  async function more() {
    if (!nextBefore) return;
    setLoadingMore(true);
    try {
      const r = await api.feed(nextBefore);
      setPosts((cur) => [...cur, ...r.posts.filter((p) => !cur.some((c) => c.id === p.id))]);
      setNextBefore(r.nextBefore);
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setLoadingMore(false);
    }
  }

  async function logout() {
    await api.logout().catch(() => {});
    token.clear();
    setMe(null);
    loadFeed();
  }

  const needLogin = () => setAskLogin(true);
  const cardProps = { me, onNeedLogin: needLogin, onImage: (images: Post["images"], i: number) => setLightbox({ images, i }) };

  return (
    <div className="relative">
      {notice && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          {notice}
          <button type="button" onClick={() => setNotice(null)} className="ml-4 text-amber-200/70 hover:text-white">
            ✕
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900/80 shadow-2xl shadow-black/30 backdrop-blur">
        {/* Who's here */}
        <div className="flex items-center justify-between gap-4 border-b border-white/5 px-4 py-3 sm:px-6">
          {openId ? (
            <button type="button" onClick={back} className="group inline-flex items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white">
              <span className="transition-transform group-hover:-translate-x-1">←</span> Thread
            </button>
          ) : (
            <span className="text-sm font-semibold text-white">For you</span>
          )}
          {me ? (
            <span className="flex items-center gap-3 text-sm text-gray-400">
              {me.admin && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-semibold text-accent">admin</span>}
              <span className="hidden sm:inline">@{me.handle}</span>
              <button type="button" onClick={logout} className="text-gray-500 hover:text-white">
                Sign out
              </button>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className={`size-1.5 rounded-full ${offline ? "bg-gray-500" : "animate-pulse bg-emerald-400"}`} />
              {offline ? "offline" : "live from my home server"}
            </span>
          )}
        </div>

        {offline ? (
          <div className="px-6 py-16 text-center">
            <p className="text-4xl">🌙</p>
            <p className="mt-4 font-semibold text-white">The feed is resting.</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-400">{offline} It runs on my home server, so it may be down for a moment.</p>
            {FEED_API && (
              <button type="button" onClick={loadFeed} className="mt-6 rounded-full border border-white/15 px-4 py-2 text-sm text-gray-200 hover:bg-white/5">
                Try again
              </button>
            )}
          </div>
        ) : openId ? (
          /* ───── Thread ───── */
          <div>
            {threadError && <p className="px-6 py-12 text-center text-gray-400">{threadError}</p>}
            {!thread && !threadError && <Skeleton />}
            {thread && (
              <>
                {thread.parent && (
                  <div className="relative opacity-80">
                    <PostCard post={thread.parent} {...cardProps} onOpen={() => open(thread.parent!.id)} />
                    <span className="absolute bottom-0 left-[2.2rem] top-16 w-px bg-white/10 sm:left-[2.7rem]" aria-hidden="true" />
                  </div>
                )}
                <PostCard key={thread.post.id} post={thread.post} {...cardProps} big onDeleted={back} />
                <div className="border-y border-white/5">
                  {me ? (
                    <Composer
                      me={me}
                      parentId={thread.post.id}
                      placeholder={`Reply to @${thread.post.author.handle}…`}
                      onPosted={(p) =>
                        setThread((t) => t && { ...t, post: { ...t.post, replyCount: t.post.replyCount + 1 }, replies: [...t.replies, p] })
                      }
                    />
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
                      <span className="text-sm text-gray-400">Sign in to reply</span>
                      <SignInButtons providers={providers} />
                    </div>
                  )}
                </div>
                <div className="divide-y divide-white/5">
                  {thread.replies.map((r) => (
                    <PostCard
                      key={r.id}
                      post={r}
                      {...cardProps}
                      onOpen={() => open(r.id)}
                      onDeleted={() => setThread((t) => t && { ...t, replies: t.replies.filter((x) => x.id !== r.id) })}
                    />
                  ))}
                  {!thread.replies.length && <p className="px-6 py-10 text-center text-sm text-gray-500">No replies yet. Start the conversation.</p>}
                </div>
              </>
            )}
          </div>
        ) : (
          /* ───── Feed ───── */
          <div>
            <div className="border-b border-white/5">
              {me ? (
                <Composer me={me} onPosted={(p) => setPosts((cur) => [p, ...cur])} />
              ) : (
                <div className="px-4 py-5 sm:px-6">
                  <p className="font-semibold text-white">Join the conversation</p>
                  <p className="mb-4 mt-1 text-sm text-gray-400">Sign in to post, reply and like. Only your name and picture are used.</p>
                  <SignInButtons providers={providers} />
                </div>
              )}
            </div>

            {fresh && (
              <button
                type="button"
                onClick={loadFeed}
                className="feed-fresh sticky top-20 z-10 mx-auto my-3 flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-ink-950 shadow-lg shadow-black/30"
              >
                ↑ New posts
              </button>
            )}

            {loading ? (
              <>
                <Skeleton />
                <Skeleton />
                <Skeleton />
              </>
            ) : posts.length ? (
              <div className="divide-y divide-white/5">
                {posts.map((p) => (
                  <PostCard
                    key={p.id}
                    post={p}
                    {...cardProps}
                    onOpen={() => open(p.id)}
                    onDeleted={() => setPosts((cur) => cur.filter((x) => x.id !== p.id))}
                  />
                ))}
              </div>
            ) : (
              <p className="px-6 py-16 text-center text-gray-400">Nothing here yet. Be the first to post!</p>
            )}

            {nextBefore && (
              <div className="border-t border-white/5 p-4 text-center">
                <button type="button" onClick={more} disabled={loadingMore} className="text-sm font-semibold text-accent hover:underline disabled:opacity-50">
                  {loadingMore ? "Loading…" : "Show older posts"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sign-in prompt (from a like while signed out) */}
      {askLogin && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setAskLogin(false)}>
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-ink-900 p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="text-lg font-semibold text-white">Sign in to join in</p>
            <p className="mb-5 mt-2 text-sm text-gray-400">Like, reply and post with your GitHub or Google account.</p>
            <div className="flex justify-center">
              <SignInButtons providers={providers} />
            </div>
          </div>
        </div>
      )}

      {/* Picture viewer */}
      {lightbox && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-black/90 p-4" onClick={() => setLightbox(null)}>
          <img
            src={lightbox.images[lightbox.i].url}
            alt=""
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((l) => l && { ...l, i: (l.i + 1) % l.images.length });
            }}
          />
          {lightbox.images.length > 1 && (
            <p className="text-sm text-gray-400">
              {lightbox.i + 1} / {lightbox.images.length}
            </p>
          )}
          <button type="button" onClick={() => setLightbox(null)} className="absolute right-4 top-4 rounded-full border border-white/15 px-3 py-1 text-sm text-gray-300 hover:bg-white/10">
            Close ✕
          </button>
        </div>
      )}
    </div>
  );
}
