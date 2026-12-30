import { readFile } from "node:fs/promises";
import pg from "pg";
import { config } from "./config.js";

// bigint ids/counts come back as JS numbers (well within 2^53 for this app)
pg.types.setTypeParser(20, (v) => Number(v));

export const pool = new pg.Pool({ connectionString: config.databaseUrl, max: 10 });

export const q = (text, params) => pool.query(text, params);

/** Applies schema.sql, retrying while the database container is still starting. */
export async function migrate() {
  const sql = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
  for (let attempt = 1; ; attempt++) {
    try {
      await pool.query(sql);
      return;
    } catch (e) {
      if (attempt >= 20) throw e;
      console.warn(`database not ready (${e.code ?? e.message}), retrying…`);
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
}

/** Removes expired sessions and abandoned sign-in attempts. */
export async function sweep() {
  await q("DELETE FROM sessions WHERE expires_at < now()");
  await q("DELETE FROM oauth_states WHERE created_at < now() - interval '15 minutes'");
}
