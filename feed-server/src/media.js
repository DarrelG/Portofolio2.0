// Uploaded images are decoded and re-encoded with sharp: that rejects files
// that are not really images, applies the photo's rotation, shrinks big
// pictures and drops all metadata (EXIF, including GPS location).

import { randomBytes } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, stat, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { Hono } from "hono";
import sharp from "sharp";
import { config } from "./config.js";

sharp.cache(false);
sharp.concurrency(1); // small home server: one image at a time

const FILE_RE = /^[a-f0-9]{32}\.webp$/;

export async function ensureUploadDir() {
  await mkdir(config.uploadDir, { recursive: true });
}

/**
 * Turns uploaded File objects into stored .webp files.
 * Returns [{ file, width, height }] or throws an Error with a message for the user.
 */
export async function storeImages(files) {
  const saved = [];
  try {
    for (const f of files) {
      if (f.size > config.limits.imageBytes) throw new UserError(`"${f.name}" is larger than 5 MB.`);
      const input = Buffer.from(await f.arrayBuffer());
      let out;
      try {
        out = await sharp(input, { limitInputPixels: 50_000_000, animated: false })
          .rotate()
          .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer({ resolveWithObject: true });
      } catch {
        throw new UserError(`"${f.name}" is not an image we can read (use JPG, PNG, WebP or GIF).`);
      }
      const file = `${randomBytes(16).toString("hex")}.webp`;
      await writeFile(join(config.uploadDir, file), out.data, { flag: "wx" });
      saved.push({ file, width: out.info.width, height: out.info.height });
    }
    return saved;
  } catch (e) {
    await removeImages(saved.map((s) => s.file));
    throw e;
  }
}

export async function removeImages(files) {
  await Promise.all(files.filter((f) => FILE_RE.test(f)).map((f) => unlink(join(config.uploadDir, f)).catch(() => {})));
}

export class UserError extends Error {}

export const imageUrl = (file) => `${config.publicUrl}/media/${file}`;

export const media = new Hono();

media.get("/:file", async (c) => {
  const file = c.req.param("file");
  if (!FILE_RE.test(file)) return c.notFound();
  const path = join(config.uploadDir, file);
  try {
    const s = await stat(path);
    return new Response(Readable.toWeb(createReadStream(path)), {
      headers: {
        "Content-Type": "image/webp",
        "Content-Length": String(s.size),
        // Names are random and files never change
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        // The site on another origin shows these images
        "Cross-Origin-Resource-Policy": "cross-origin",
      },
    });
  } catch {
    return c.notFound();
  }
});
