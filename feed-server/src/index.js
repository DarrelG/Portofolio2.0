import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import { auth, readUser } from "./auth.js";
import { config } from "./config.js";
import { migrate, pool, sweep } from "./db.js";
import { ensureUploadDir, media } from "./media.js";
import { admin, posts } from "./posts.js";

const app = new Hono();

app.use("*", secureHeaders({ crossOriginResourcePolicy: "cross-origin" }));
app.use(
  "*",
  cors({
    origin: (origin) => (config.allowedOrigins.includes(origin) ? origin : null),
    allowMethods: ["GET", "POST", "DELETE"],
    allowHeaders: ["Authorization", "Content-Type"],
    maxAge: 86400,
  }),
);
// Posts may carry 4 pictures of up to 5 MB; everything else is small.
const tooBig = (c) => c.json({ error: "That upload is too large." }, 413);
const bigLimit = bodyLimit({ maxSize: 22 * 1024 * 1024, onError: tooBig });
const smallLimit = bodyLimit({ maxSize: 64 * 1024, onError: tooBig });
app.use("*", (c, next) => (c.req.method === "POST" && c.req.path === "/posts" ? bigLimit : smallLimit)(c, next));
app.use("*", readUser);

app.get("/health", async (c) => {
  await pool.query("SELECT 1");
  return c.json({ ok: true });
});
app.route("/auth", auth);
app.route("/posts", posts);
app.route("/admin", admin);
app.route("/media", media);

app.notFound((c) => c.json({ error: "Not found" }, 404));
app.onError((err, c) => {
  console.error(err);
  return c.json({ error: "Something went wrong on our side." }, 500);
});

await migrate();
await ensureUploadDir();
setInterval(() => sweep().catch((e) => console.error("sweep:", e.message)), 3_600_000).unref();

const server = serve({ fetch: app.fetch, port: config.port, hostname: "0.0.0.0" }, (info) =>
  console.log(`feed api listening on :${info.port} (public ${config.publicUrl})`),
);

for (const sig of ["SIGTERM", "SIGINT"]) {
  process.on(sig, () => {
    console.log(`${sig}: shutting down`);
    server.close(() => pool.end().then(() => process.exit(0)));
    setTimeout(() => process.exit(0), 8000).unref();
  });
}
