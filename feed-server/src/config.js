// All settings come from the environment (see env.example).

const list = (v) => (v ?? "").split(",").map((s) => s.trim()).filter(Boolean);

function required(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}

export const config = {
  port: Number(process.env.PORT ?? 8787),
  databaseUrl: required("DATABASE_URL"),
  /** Public URL of this API, e.g. https://api.example.com (used for OAuth callbacks and image links) */
  publicUrl: required("PUBLIC_URL").replace(/\/$/, ""),
  /** Sites allowed to call the API and to receive a login token, e.g. https://darrelg.github.io */
  allowedOrigins: list(process.env.ALLOWED_ORIGINS),
  /** "github:DarrelG,google:1234567890": may delete any post and ban users */
  admins: new Set(list(process.env.ADMIN_USERS).map((s) => s.toLowerCase())),
  uploadDir: process.env.UPLOAD_DIR ?? "/data/uploads",
  sessionDays: Number(process.env.SESSION_DAYS ?? 30),
  providers: {
    github: process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
      ? { id: process.env.GITHUB_CLIENT_ID, secret: process.env.GITHUB_CLIENT_SECRET }
      : null,
    google: process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? { id: process.env.GOOGLE_CLIENT_ID, secret: process.env.GOOGLE_CLIENT_SECRET }
      : null,
  },
  limits: {
    bodyChars: 500,
    images: 4,
    imageBytes: 5 * 1024 * 1024,
  },
};
