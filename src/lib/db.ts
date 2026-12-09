import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export type Paste = {
  id: string;
  slug: string | null;
  title: string | null;
  language: string;
  content: string;
  createdAt: number;
  expiresAt: number | null;
  deleteTokenHash: string;
};

export type NewPaste = {
  id: string;
  slug: string | null;
  title: string | null;
  language: string;
  content: string;
  expiresAt: number | null;
  deleteTokenHash: string;
};

type PasteRow = {
  id: string;
  slug: string | null;
  title: string | null;
  language: string;
  content: string;
  created_at: number;
  expires_at: number | null;
  delete_token_hash: string;
};

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "pastes.db");

declare global {
  var __pasteDatabase: DatabaseSync | undefined;
}

function openDatabase(): DatabaseSync {
  mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_FILE);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS pastes (
      id TEXT PRIMARY KEY,
      slug TEXT,
      title TEXT,
      language TEXT NOT NULL DEFAULT 'plaintext',
      content TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER,
      delete_token_hash TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS pastes_expires_at_idx ON pastes (expires_at);
  `);

  // Databases created before custom links need the slug column added.
  const columns = db
    .prepare("PRAGMA table_info(pastes)")
    .all() as unknown as Array<{ name: string }>;
  if (!columns.some((column) => column.name === "slug")) {
    db.exec("ALTER TABLE pastes ADD COLUMN slug TEXT");
  }
  db.exec(
    "CREATE UNIQUE INDEX IF NOT EXISTS pastes_slug_idx ON pastes (slug)",
  );

  return db;
}

export function getDb(): DatabaseSync {
  globalThis.__pasteDatabase ??= openDatabase();
  return globalThis.__pasteDatabase;
}

function rowToPaste(row: PasteRow): Paste {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    language: row.language,
    content: row.content,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    deleteTokenHash: row.delete_token_hash,
  };
}

/** True when a value is already used as an id or a custom link ending. */
export function publicPathTaken(value: string, excludeId?: string): boolean {
  const excluded = excludeId ?? null;
  const row = getDb()
    .prepare(
      `SELECT 1 AS found FROM pastes
       WHERE (id = ? OR slug = ?) AND (? IS NULL OR id <> ?)`,
    )
    .get(value, value, excluded, excluded);
  return Boolean(row);
}

export function insertPaste(input: NewPaste): void {
  getDb()
    .prepare(
      `INSERT INTO pastes (id, slug, title, language, content, created_at, expires_at, delete_token_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.id,
      input.slug,
      input.title,
      input.language,
      input.content,
      Date.now(),
      input.expiresAt,
      input.deleteTokenHash,
    );
}

/** Look a paste up by its internal id or its custom link ending. */
export function getPaste(lookup: string): Paste | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM pastes WHERE id = ? OR slug = ?")
    .get(lookup, lookup) as unknown as PasteRow | undefined;

  if (!row) return null;

  if (row.expires_at !== null && row.expires_at <= Date.now()) {
    db.prepare("DELETE FROM pastes WHERE id = ?").run(row.id);
    return null;
  }

  return rowToPaste(row);
}

export function updatePasteSlug(id: string, slug: string | null): void {
  getDb().prepare("UPDATE pastes SET slug = ? WHERE id = ?").run(slug, id);
}

export function deletePaste(id: string): void {
  getDb().prepare("DELETE FROM pastes WHERE id = ?").run(id);
}
