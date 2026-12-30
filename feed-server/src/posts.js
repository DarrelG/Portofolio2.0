import { Hono } from "hono";
import { config } from "./config.js";
import { pool, q } from "./db.js";
import { isAdmin, publicUser, requireUser } from "./auth.js";
import { allow, clientIp } from "./limits.js";
import { imageUrl, removeImages, storeImages, UserError } from "./media.js";

const SELECT = `
  SELECT p.id, p.parent_id, p.body, p.created_at,
         u.id AS u_id, u.handle, u.name, u.avatar_url, u.provider,
         (SELECT count(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
         (SELECT count(*) FROM posts r JOIN users ru ON ru.id = r.user_id
           WHERE r.parent_id = p.id AND r.deleted_at IS NULL AND NOT ru.banned) AS reply_count,
         EXISTS (SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = $1) AS liked,
         COALESCE((SELECT json_agg(json_build_object('file', i.file, 'width', i.width, 'height', i.height) ORDER BY i.position)
                   FROM post_images i WHERE i.post_id = p.id), '[]') AS images
  FROM posts p JOIN users u ON u.id = p.user_id
  WHERE p.deleted_at IS NULL AND NOT u.banned`;

const shape = (r, viewer) => ({
  id: r.id,
  parentId: r.parent_id,
  body: r.body,
  createdAt: r.created_at,
  author: { id: r.u_id, handle: r.handle, name: r.name, avatar: r.avatar_url, provider: r.provider },
  likeCount: r.like_count,
  replyCount: r.reply_count,
  liked: r.liked,
  images: r.images.map((i) => ({ url: imageUrl(i.file), width: i.width, height: i.height })),
  canDelete: !!viewer && (viewer.id === r.u_id || isAdmin(viewer)),
});

const idParam = (v) => (/^\d{1,18}$/.test(v ?? "") ? Number(v) : null);

async function loadPost(id, viewer) {
  const { rows } = await q(`${SELECT} AND p.id = $2`, [viewer?.id ?? null, id]);
  return rows[0] ? shape(rows[0], viewer) : null;
}

export const posts = new Hono();

/** Feed: newest top-level posts. ?before=<id> pages back, ?user=<handle> filters. */
posts.get("/", async (c) => {
  const viewer = c.get("user");
  const before = idParam(c.req.query("before"));
  const limit = Math.min(Math.max(Number(c.req.query("limit")) || 20, 1), 50);
  const handle = c.req.query("user");
  const { rows } = await q(
    `${SELECT} AND p.parent_id IS NULL
       AND ($2::bigint IS NULL OR p.id < $2)
       AND ($3::text IS NULL OR u.handle = $3)
     ORDER BY p.id DESC LIMIT $4`,
    [viewer?.id ?? null, before, handle ?? null, limit + 1],
  );
  const more = rows.length > limit;
  const items = rows.slice(0, limit).map((r) => shape(r, viewer));
  return c.json({ posts: items, nextBefore: more ? items[items.length - 1].id : null });
});

/** One post with its replies (oldest first), and the post it answers, if any. */
posts.get("/:id", async (c) => {
  const viewer = c.get("user");
  const id = idParam(c.req.param("id"));
  const post = id && (await loadPost(id, viewer));
  if (!post) return c.json({ error: "This post does not exist or was deleted." }, 404);
  const { rows } = await q(`${SELECT} AND p.parent_id = $2 ORDER BY p.id ASC LIMIT 200`, [viewer?.id ?? null, id]);
  const parent = post.parentId ? await loadPost(post.parentId, viewer) : null;
  return c.json({ post, parent, replies: rows.map((r) => shape(r, viewer)) });
});

/** New post or reply. multipart/form-data: body, parent_id?, images (0-4 files). */
posts.post("/", requireUser, async (c) => {
  const user = c.get("user");
  if (!allow(`post:${user.id}`, 1, 15_000)) return c.json({ error: "Slow down a little: one post every 15 seconds." }, 429);
  if (!allow(`posth:${user.id}`, 30, 3_600_000) || !allow(`postip:${clientIp(c)}`, 60, 3_600_000))
    return c.json({ error: "You've posted a lot this hour. Try again later." }, 429);

  let form;
  try {
    form = await c.req.parseBody({ all: true });
  } catch {
    return c.json({ error: "Could not read the form." }, 400);
  }
  const body = String(form.body ?? "").replace(/\r\n/g, "\n").trim();
  const files = [form.images ?? []].flat().filter((f) => f instanceof File && f.size > 0);
  const parentId = form.parent_id ? idParam(String(form.parent_id)) : null;

  if ([...body].length > config.limits.bodyChars) return c.json({ error: `Posts can be up to ${config.limits.bodyChars} characters.` }, 400);
  if (!body && !files.length) return c.json({ error: "Write something or add a picture." }, 400);
  if (files.length > config.limits.images) return c.json({ error: `Up to ${config.limits.images} pictures per post.` }, 400);
  if (form.parent_id && !parentId) return c.json({ error: "Bad reply target." }, 400);
  if (parentId) {
    const { rowCount } = await q("SELECT 1 FROM posts WHERE id = $1 AND deleted_at IS NULL", [parentId]);
    if (!rowCount) return c.json({ error: "The post you're replying to is gone." }, 404);
  }

  let images = [];
  try {
    images = await storeImages(files);
  } catch (e) {
    if (e instanceof UserError) return c.json({ error: e.message }, 400);
    throw e;
  }

  const client = await pool.connect();
  let id;
  try {
    await client.query("BEGIN");
    ({ rows: [{ id }] } = await client.query(
      "INSERT INTO posts (user_id, parent_id, body) VALUES ($1, $2, $3) RETURNING id",
      [user.id, parentId, body],
    ));
    for (const [i, img] of images.entries()) {
      await client.query(
        "INSERT INTO post_images (post_id, file, width, height, position) VALUES ($1, $2, $3, $4, $5)",
        [id, img.file, img.width, img.height, i],
      );
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    await removeImages(images.map((i) => i.file));
    throw e;
  } finally {
    client.release();
  }
  return c.json({ post: await loadPost(id, user) }, 201);
});

/** Delete: the author, or an admin. Pictures are removed from disk right away. */
posts.delete("/:id", requireUser, async (c) => {
  const user = c.get("user");
  const id = idParam(c.req.param("id"));
  const { rows } = await q("SELECT user_id FROM posts WHERE id = $1 AND deleted_at IS NULL", [id]);
  if (!rows[0]) return c.json({ error: "Already gone." }, 404);
  if (rows[0].user_id !== user.id && !isAdmin(user)) return c.json({ error: "You can only delete your own posts." }, 403);
  const imgs = await q("DELETE FROM post_images WHERE post_id = $1 RETURNING file", [id]);
  await q("UPDATE posts SET deleted_at = now(), body = '' WHERE id = $1", [id]);
  await removeImages(imgs.rows.map((r) => r.file));
  return c.json({ ok: true });
});

async function setLike(c, on) {
  const user = c.get("user");
  if (!allow(`like:${user.id}`, 120, 60_000)) return c.json({ error: "Too many likes, take a breath." }, 429);
  const id = idParam(c.req.param("id"));
  const { rowCount } = await q("SELECT 1 FROM posts WHERE id = $1 AND deleted_at IS NULL", [id]);
  if (!rowCount) return c.json({ error: "This post is gone." }, 404);
  if (on) await q("INSERT INTO likes (user_id, post_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [user.id, id]);
  else await q("DELETE FROM likes WHERE user_id = $1 AND post_id = $2", [user.id, id]);
  const { rows } = await q("SELECT count(*) AS n FROM likes WHERE post_id = $1", [id]);
  return c.json({ liked: on, likeCount: rows[0].n });
}
posts.post("/:id/like", requireUser, (c) => setLike(c, true));
posts.delete("/:id/like", requireUser, (c) => setLike(c, false));

/** Admin: ban or unban a user. Banning hides their posts and signs them out everywhere. */
export const admin = new Hono();
admin.use("*", requireUser, async (c, next) => {
  if (!isAdmin(c.get("user"))) return c.json({ error: "Admins only." }, 403);
  await next();
});
admin.post("/users/:id/ban", async (c) => {
  const id = idParam(c.req.param("id"));
  const { banned = true } = await c.req.json().catch(() => ({}));
  const { rows } = await q("UPDATE users SET banned = $2 WHERE id = $1 RETURNING *", [id, !!banned]);
  if (!rows[0]) return c.json({ error: "No such user." }, 404);
  if (isAdmin(rows[0])) {
    await q("UPDATE users SET banned = false WHERE id = $1", [id]);
    return c.json({ error: "Admins can't be banned." }, 400);
  }
  if (banned) await q("DELETE FROM sessions WHERE user_id = $1", [id]);
  return c.json({ user: publicUser(rows[0]), banned: !!banned });
});
