/**
 * Client for the Feed API on the home server (see feed-server/).
 * Its address comes from NEXT_PUBLIC_FEED_API at build time.
 */

export const FEED_API = (process.env.NEXT_PUBLIC_FEED_API ?? "").replace(/\/$/, "");

export type Author = { id: number; handle: string; name: string; avatar: string | null; provider: "github" | "google" };
export type Post = {
  id: number;
  parentId: number | null;
  body: string;
  createdAt: string;
  author: Author;
  likeCount: number;
  replyCount: number;
  liked: boolean;
  images: { url: string; width: number; height: number }[];
  canDelete: boolean;
};
export type Me = Author & { admin: boolean; banned: boolean };
export type Providers = { github: boolean; google: boolean };

const TOKEN_KEY = "feed-token";

export const token = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!FEED_API) throw new ApiError("The feed isn't connected yet.", 0);
  const t = token.get();
  let res: Response;
  try {
    res = await fetch(`${FEED_API}${path}`, {
      ...init,
      headers: { ...(t ? { Authorization: `Bearer ${t}` } : {}), ...init.headers },
    });
  } catch {
    throw new ApiError("Can't reach the feed server right now.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && t) token.clear(); // expired or revoked
  if (!res.ok) throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status);
  return data as T;
}

export const api = {
  providers: () => call<Providers>("/auth/providers"),
  me: () => call<{ user: Me | null }>("/auth/me"),
  logout: () => call("/auth/logout", { method: "POST" }),
  feed: (before?: number, user?: string) => {
    const p = new URLSearchParams();
    if (before) p.set("before", String(before));
    if (user) p.set("user", user);
    return call<{ posts: Post[]; nextBefore: number | null }>(`/posts?${p}`);
  },
  thread: (id: number) => call<{ post: Post; parent: Post | null; replies: Post[] }>(`/posts/${id}`),
  create: (body: string, images: File[], parentId?: number) => {
    const form = new FormData();
    form.set("body", body);
    if (parentId) form.set("parent_id", String(parentId));
    images.forEach((f) => form.append("images", f));
    return call<{ post: Post }>("/posts", { method: "POST", body: form });
  },
  remove: (id: number) => call(`/posts/${id}`, { method: "DELETE" }),
  like: (id: number, on: boolean) =>
    call<{ liked: boolean; likeCount: number }>(`/posts/${id}/like`, { method: on ? "POST" : "DELETE" }),
  ban: (userId: number) =>
    call(`/admin/users/${userId}/ban`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ banned: true }),
    }),
};

/** Sends the visitor to GitHub/Google; they come back to this page with a token. */
export function signIn(provider: keyof Providers) {
  const back = window.location.href.split("#")[0];
  window.location.href = `${FEED_API}/auth/${provider}/start?return_to=${encodeURIComponent(back)}`;
}

/** Reads #feed_token / #feed_error left by the sign-in redirect, then cleans the URL. */
export function takeAuthResult(): { error?: string } {
  const h = new URLSearchParams(window.location.hash.slice(1));
  const t = h.get("feed_token");
  const err = h.get("feed_error");
  if (!t && !err) return {};
  if (t) token.set(t);
  history.replaceState(null, "", window.location.pathname + window.location.search);
  const messages: Record<string, string> = {
    cancelled: "Sign-in was cancelled.",
    banned: "This account can no longer post here.",
    failed: "Sign-in didn't work. Please try again.",
  };
  return err ? { error: messages[err] ?? messages.failed } : {};
}

export function timeAgo(iso: string) {
  const s = Math.max(1, (Date.now() - Date.parse(iso)) / 1000);
  if (s < 60) return `${Math.floor(s)}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 604800) return `${Math.floor(s / 86400)}d`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
