// Sign in with GitHub or Google (OAuth 2 authorization code + PKCE).
//
// The site lives on another domain than this API, and browsers block such
// third-party cookies more and more. So instead of a cookie, the callback hands
// the site a session token in the URL fragment (#feed_token=...), which never
// reaches any server. The site then sends it as "Authorization: Bearer ...".
// The token only ever goes to a return URL whose origin is in ALLOWED_ORIGINS.

import { createHash, randomBytes } from "node:crypto";
import { Hono } from "hono";
import { config } from "./config.js";
import { q } from "./db.js";
import { allow, clientIp } from "./limits.js";

const b64url = (buf) => buf.toString("base64url");
const sha256 = (s) => createHash("sha256").update(s).digest();
const TIMEOUT = () => AbortSignal.timeout(10_000);

const PROVIDERS = {
  github: {
    authorize: "https://github.com/login/oauth/authorize",
    scope: "", // public profile only
    async profile(code, verifier, redirectUri, { id, secret }) {
      const tok = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: id, client_secret: secret, code, redirect_uri: redirectUri, code_verifier: verifier }),
        signal: TIMEOUT(),
      }).then((r) => r.json());
      if (!tok.access_token) throw new Error(`github token: ${tok.error ?? "no token"}`);
      const u = await fetch("https://api.github.com/user", {
        headers: { Authorization: `Bearer ${tok.access_token}`, Accept: "application/vnd.github+json", "User-Agent": "portfolio-feed" },
        signal: TIMEOUT(),
      }).then((r) => r.json());
      if (!u.id) throw new Error("github user: no id");
      return { providerId: String(u.id), login: u.login, name: u.name || u.login, avatar: u.avatar_url ?? null, handleHint: u.login };
    },
  },
  google: {
    authorize: "https://accounts.google.com/o/oauth2/v2/auth",
    scope: "openid profile", // name + picture, no email
    async profile(code, verifier, redirectUri, { id, secret }) {
      const tok = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ code, client_id: id, client_secret: secret, redirect_uri: redirectUri, grant_type: "authorization_code", code_verifier: verifier }),
        signal: TIMEOUT(),
      }).then((r) => r.json());
      if (!tok.access_token) throw new Error(`google token: ${tok.error ?? "no token"}`);
      const u = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
        headers: { Authorization: `Bearer ${tok.access_token}` },
        signal: TIMEOUT(),
      }).then((r) => r.json());
      if (!u.sub) throw new Error("google user: no sub");
      return { providerId: String(u.sub), login: null, name: u.name || "Google user", avatar: u.picture ?? null, handleHint: u.given_name || u.name || "user" };
    },
  },
};

/** "Jane Doe" -> "janedoe"; letters, digits, _ only, 3-20 chars. */
function slug(s) {
  const base = s.normalize("NFKD").replace(/[^\w]/g, "").toLowerCase().slice(0, 15);
  return base.length >= 3 ? base : `user${base}`;
}

async function uniqueHandle(hint) {
  const base = slug(hint);
  for (let i = 0; i < 20; i++) {
    const h = i === 0 ? base : `${base}${Math.floor(1000 + Math.random() * 9000)}`;
    const { rowCount } = await q("SELECT 1 FROM users WHERE handle = $1", [h]);
    if (!rowCount) return h;
  }
  return `user${randomBytes(4).toString("hex")}`;
}

/** Is `url` on one of the allowed sites? Returns the URL without its fragment, or null. */
function safeReturn(url) {
  try {
    const u = new URL(url);
    if (!config.allowedOrigins.includes(u.origin)) return null;
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

export function isAdmin(user) {
  if (!user) return false;
  const keys = [`${user.provider}:${user.provider_id}`];
  if (user.provider_login) keys.push(`${user.provider}:${user.provider_login}`);
  return keys.some((k) => config.admins.has(k.toLowerCase()));
}

/** Public view of a user, safe to send to anyone. */
export const publicUser = (u) => ({
  id: u.id,
  handle: u.handle,
  name: u.name,
  avatar: u.avatar_url,
  provider: u.provider,
});

/** Middleware: sets c.get("user") when a valid token is sent (or null). */
export async function readUser(c, next) {
  const auth = c.req.header("authorization") ?? "";
  let user = null;
  if (auth.startsWith("Bearer ") && auth.length < 200) {
    const { rows } = await q(
      `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.expires_at > now()`,
      [sha256(auth.slice(7))],
    );
    user = rows[0] ?? null;
  }
  c.set("user", user);
  await next();
}

/** Middleware: 401 unless signed in, 403 if banned. */
export async function requireUser(c, next) {
  const user = c.get("user");
  if (!user) return c.json({ error: "Please sign in first." }, 401);
  if (user.banned) return c.json({ error: "This account can no longer post." }, 403);
  await next();
}

export const auth = new Hono();

auth.get("/providers", (c) =>
  c.json({ github: !!config.providers.github, google: !!config.providers.google }),
);

auth.get("/:provider/start", async (c) => {
  const name = c.req.param("provider");
  const p = PROVIDERS[name];
  const creds = config.providers[name];
  if (!p || !creds) return c.text("This sign-in option is not set up.", 404);
  const returnTo = safeReturn(c.req.query("return_to") ?? "");
  if (!returnTo) return c.text("return_to must be a page of an allowed site.", 400);
  if (!allow(`start:${clientIp(c)}`, 20, 600_000)) return c.text("Too many sign-in attempts. Try again in a few minutes.", 429);

  const state = b64url(randomBytes(24));
  const verifier = b64url(randomBytes(32));
  await q("INSERT INTO oauth_states (state, provider, verifier, return_to) VALUES ($1, $2, $3, $4)", [state, name, verifier, returnTo]);

  const url = new URL(p.authorize);
  url.search = new URLSearchParams({
    client_id: creds.id,
    redirect_uri: `${config.publicUrl}/auth/${name}/callback`,
    response_type: "code",
    state,
    code_challenge: b64url(sha256(verifier)),
    code_challenge_method: "S256",
    ...(p.scope ? { scope: p.scope } : {}),
    ...(name === "google" ? { prompt: "select_account" } : {}),
  }).toString();
  return c.redirect(url.toString());
});

auth.get("/:provider/callback", async (c) => {
  const name = c.req.param("provider");
  const p = PROVIDERS[name];
  const creds = config.providers[name];
  const { code, state, error } = c.req.query();
  // Each state works once, and only within 15 minutes.
  const { rows } = await q(
    `DELETE FROM oauth_states WHERE state = $1 AND provider = $2 AND created_at > now() - interval '15 minutes'
     RETURNING verifier, return_to`,
    [state ?? "", name],
  );
  const st = rows[0];
  if (!p || !creds || !st) return c.text("This sign-in link has expired. Please try again from the site.", 400);
  const back = (frag) => c.redirect(`${st.return_to}#${frag}`);
  if (error || !code) return back("feed_error=cancelled");

  try {
    const prof = await p.profile(code, st.verifier, `${config.publicUrl}/auth/${name}/callback`, creds);
    const existing = await q("SELECT * FROM users WHERE provider = $1 AND provider_id = $2", [name, prof.providerId]);
    let user = existing.rows[0];
    if (user) {
      ({ rows: [user] } = await q(
        "UPDATE users SET name = $2, avatar_url = $3, provider_login = $4 WHERE id = $1 RETURNING *",
        [user.id, prof.name.slice(0, 60), prof.avatar, prof.login],
      ));
    } else {
      ({ rows: [user] } = await q(
        `INSERT INTO users (provider, provider_id, provider_login, handle, name, avatar_url)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [name, prof.providerId, prof.login, await uniqueHandle(prof.handleHint), prof.name.slice(0, 60), prof.avatar],
      ));
    }
    if (user.banned) return back("feed_error=banned");

    const token = b64url(randomBytes(32));
    await q(
      `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))`,
      [sha256(token), user.id, config.sessionDays],
    );
    return back(`feed_token=${token}`);
  } catch (e) {
    console.error("sign-in failed:", e.message);
    return back("feed_error=failed");
  }
});

auth.get("/me", (c) => {
  const u = c.get("user");
  if (!u) return c.json({ user: null });
  return c.json({ user: { ...publicUser(u), admin: isAdmin(u), banned: u.banned } });
});

auth.post("/logout", async (c) => {
  const h = c.req.header("authorization") ?? "";
  if (h.startsWith("Bearer ")) await q("DELETE FROM sessions WHERE token_hash = $1", [sha256(h.slice(7))]);
  return c.json({ ok: true });
});
