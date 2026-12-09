# 11 — API and data

## 1. Routes

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/pastes` | rate limit | Create a paste |
| `GET` | `/api/pastes/[id]` | none | Metadata by id or slug |
| `PATCH` | `/api/pastes/[id]` | `x-delete-token` | Set, change, or clear the slug |
| `DELETE` | `/api/pastes/[id]` | `x-delete-token` | Delete the paste |
| `GET` | `/[id]/raw` | none | Plain-text content |

`[id]` accepts the immutable internal id or the custom slug.

## 2. Create

`POST /api/pastes`

```json
{
  "content": "const add = (a, b) => a + b;",
  "title": "Optional title",
  "slug": "my-snippet"
}
```

- `content` required, non-empty, ≤ 500,000 characters.
- `title` optional, trimmed, max 120 characters.
- `slug` optional. Normalized with `cleanSlug`; blank means no slug.
- `language` and `expiresIn` are ignored if sent. Language is always detected
  server-side; expiry is always 1 hour.

Success `201`:

```json
{
  "id": "bpewW1oJ",
  "slug": "my-snippet",
  "url": "/my-snippet",
  "deleteToken": "4hAbK_I2aQ_zi_87heaHh1jZ73X6x6IS",
  "expiresAt": 1796764667199
}
```

Errors:

| Status | When |
|---|---|
| `400` | invalid JSON, empty content, invalid slug |
| `409` | slug already used as an id or slug |
| `413` | content over the limit |
| `429` | more than 30 creates/minute for the IP |

Rate limit key: first value of `x-forwarded-for`, else `x-real-ip`, else
`local`. Implemented as an in-memory `Map` (`globalThis.__createRateBuckets`),
so it is per server instance and resets on restart.

## 3. Read metadata

`GET /api/pastes/[id]` → `200`:

```json
{
  "id": "bpewW1oJ",
  "slug": "my-snippet",
  "url": "/my-snippet",
  "title": null,
  "language": "javascript",
  "createdAt": 1796761067200,
  "expiresAt": 1796764667199,
  "length": 14,
  "lines": 1
}
```

- Missing or expired → `404 { "error": "Paste not found." }`.
- An expired row is deleted during the lookup.

## 4. Edit link ending

`PATCH /api/pastes/[id]` with `x-delete-token`.

```json
{ "slug": "new-ending" }
```

- `slug` must be a string. Empty/whitespace clears the custom ending and reverts
  to the random id.
- Non-empty values are cleaned and validated; collisions with any id or slug
  return `409`.
- Success `200`:

```json
{ "id": "bpewW1oJ", "slug": "new-ending", "url": "/new-ending" }
```

- Missing token `401`, bad token `403`, missing paste `404`.
- The internal id never changes, and the token stays valid after a slug change.

## 5. Delete

`DELETE /api/pastes/[id]` with `x-delete-token`.

- Success `204`.
- Missing token `401`, bad token `403`, missing paste `404`.
- The client removes the local token and navigates to `/`.

## 6. Raw

`GET /[id]/raw`

- `200` with `text/plain; charset=utf-8`, `content-disposition: inline`,
  `cache-control: no-store`.
- Filename: sanitized title or internal id + `.txt`.
- Missing/expired → `404` with plain text `Paste not found.\n`.

## 7. Slug rules

Source: `src/lib/slug.ts`.

| Rule | Value |
|---|---|
| Min length | 3 |
| Max length | 40 |
| Allowed characters | `a-z`, `0-9`, `-` |
| Start/end | letter or number |
| Case | lowercased |
| Uniqueness | across `id` and `slug` |
| Blank | allowed → random id link |
| Edit | owner only, via delete token |

`cleanSlug` trims, lowercases, converts invalid runs to `-`, collapses repeated
dashes, and trims edge dashes. `normalizeSlugInput` does the same while typing
but keeps a trailing dash and caps at 40 characters. `slugProblem` returns a
user-facing message or `null`.

## 8. Database

SQLite file: `.data/pastes.db`. Connection cached on
`globalThis.__pasteDatabase`.

```sql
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
CREATE UNIQUE INDEX IF NOT EXISTS pastes_slug_idx ON pastes (slug);
```

- SQLite unique indexes allow multiple `NULL` slugs.
- `openDatabase()` runs `PRAGMA journal_mode = WAL` and
  `PRAGMA busy_timeout = 5000`.
- Existing databases are migrated by checking `PRAGMA table_info(pastes)` and
  running `ALTER TABLE pastes ADD COLUMN slug TEXT` when needed.
- Lookup: `SELECT * FROM pastes WHERE id = ? OR slug = ?`.
- Expiry cleanup: if `expires_at <= Date.now()`, delete by internal `id` and
  return `null`.
- There is no background sweeper; expired rows are removed on read.

## 9. Tokens and ids

- Id: 8 characters from `0-9A-Za-z` (`newId`), random bytes.
- Delete token: 24 random bytes, base64url (`newToken`).
- Stored: SHA-256 hex of the token (`hashToken`).
- Verified with `crypto.timingSafeEqual` (`verifyToken`).
- Browser storage key: `codeshare:token:<internal id>`.

## 10. Security notes

- Paste content is never executed. Shiki generates escaped HTML; raw is served as
  `text/plain`.
- The delete token is only returned once, on create.
- Metadata GET is public; it exposes no token.
- Rate limiting is best-effort and in-memory. A multi-instance deployment needs a
  shared store.
- `.data/` is git-ignored; deployment needs persistent storage.
