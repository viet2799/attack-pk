import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { desc, sql } from "drizzle-orm";
const pool = new pg.Pool({
  connectionString:
    process.env.DATABASE_URL ??
    "postgres://vandai:vandai_local@127.0.0.1:5434/vandai",
  connectionTimeoutMillis: 3000,
});
const db = drizzle(pool);
const matches = pgTable("matches", {
  id: text().primaryKey(),
  winner: integer().notNull(),
  reason: text().notNull(),
  frames: integer().notNull(),
  finished: timestamp({ withTimezone: true }).defaultNow().notNull(),
});
export async function initDB() {
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(718952)`);
    await tx.execute(
      sql`CREATE TABLE IF NOT EXISTS matches(id text PRIMARY KEY,winner integer NOT NULL,reason text NOT NULL,frames integer NOT NULL,finished timestamptz NOT NULL DEFAULT now())`,
    );
  });
}
export const ping = () => db.execute(sql`select 1`);
export const history = () =>
  db.select().from(matches).orderBy(desc(matches.finished)).limit(20);
export const record = (row: typeof matches.$inferInsert) =>
  db.insert(matches).values(row).onConflictDoNothing();
