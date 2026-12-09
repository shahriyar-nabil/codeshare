# MEMORY — CodeShare

Last updated: **2026-12-09**

This is the living state file for the project. It records what exists, why
decisions were made, what was verified, and what is left. Update it when behavior
or a product decision changes; do not rewrite history.

---

## 1. Objective

A small anonymous code pastebin: paste a snippet, get a short read-only link,
syntax highlighted. Every link expires after 1 hour. Creators can choose a custom
link ending and edit it later with a device-local delete token.

Not a portfolio, not a social network, not a collaborative editor.

---

## 2. Current status

**Feature-complete for the current scope.** Public links are root-level:
`/<id>` or `/<slug>`, with raw at `/<segment>/raw`. The `/p/` prefix has been
removed.

### Shipped

- [x] Create paste from a line-numbered editor
- [x] Server-side language auto-detection (no language picker)
- [x] Shiki `github-light` highlighting, server-rendered
- [x] Mandatory 1-hour expiry (no expiry picker)
- [x] Custom link ending on create (optional)
- [x] Edit/clear link ending from the owner bar
- [x] Copy link, copy code, download `.txt`, raw view
- [x] Delete with a hashed, device-local token
- [x] Rate limit: 30 creates/minute/IP
- [x] Light-only visual system from the design profile
- [x] Root-level URLs (`/<segment>`), long-paste horizontal scroll
- [x] Keyboard-focusable code region and unclipped inset focus rings

---

## 3. Decisions log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-09 | Adopt the `delete/` design profile as CodeShare's visual system | User wanted that design language, not a portfolio build |
| 2026-12-09 | Light theme only | Design profile; user requirement |
| 2026-12-09 | Remove language and expiry selectors | User request; reduce choices |
| 2026-12-09 | Every paste expires 1 hour after creation | User requirement |
| 2026-12-09 | Language always auto-detected server-side | No picker; deterministic contract |
| 2026-12-09 | Custom link ending is a unique nullable `slug` | Creator-editable alias without changing the immutable id |
| 2026-12-09 | Token remains keyed by internal id | Editing a slug must not invalidate delete/edit rights |
| 2026-12-09 | Slug uniqueness covers both `id` and `slug` | A public path can only resolve to one paste |
| 2026-12-09 | Inset focus rings on clipped surfaces | The outward ring was cropped by `overflow-hidden` |
| 2026-12-09 | Remove the `/p/` prefix from public links | User request; links are now `/<segment>` |
| 2026-12-09 | Replace `delete/` with `doc/` and **remove `delete/`** | Keep one canonical doc set; user requested deletion |

---

## 4. Invariants

### URLs

| What | Pattern |
|---|---|
| Paste | `/<id>` or `/<slug>` |
| Raw | `/<id>/raw` or `/<slug>/raw` |
| Create API | `POST /api/pastes` |
| Metadata API | `GET /api/pastes/<id>` (also accepts slug) |
| Edit slug | `PATCH /api/pastes/<id>` + `x-delete-token` |
| Delete | `DELETE /api/pastes/<id>` + `x-delete-token` |

There is no `/p/` route anymore. Do not reintroduce it without a redirect plan.

### Paste lifetime

`PASTE_TTL_MS = 60 * 60 * 1000`. `expiresAt = Date.now() + PASTE_TTL_MS`.
Expired rows are deleted on read. No background sweeper. No custom expiry.

### Slugs

- 3–40 characters.
- Lowercase `a-z`, `0-9`, `-`.
- Must start and end with a letter or number.
- Unique across ids and slugs.
- Blank = no slug, use the random id.
- Editable only with the delete token; clearing reverts to the id.

### Tokens

- Token: 24 random bytes, base64url.
- Stored: SHA-256 hex.
- Compared with `crypto.timingSafeEqual`.
- Browser key: `codeshare:token:<internal id>`.

### Response shape

`POST /api/pastes` → `201`

```json
{
  "id": "bpewW1oJ",
  "slug": "my-snippet",
  "url": "/my-snippet",
  "deleteToken": "…",
  "expiresAt": 1796764667199
}
```

---

## 5. Visual system snapshot

- Page `#FBFBFA`, surface `#FFFFFF`, ink `#171918`, muted `#666D69`,
  soft `#909793`, line `#E8EAE7`, accent `#F07843`, accent-soft `#FFF0E9`.
- Manrope headings, DM Sans UI, DM Mono labels/code.
- 1120px container, 18px cards, 12px inner panes, pill buttons.
- Card shadows only on the paste/404 cards (`#1820190D`).
- Focus: 3px orange, offset 3px; inset 2px at offset -2px on
  `.editor-input` and `.code-surface`.
- Shiki `github-light`; line numbers via CSS counters; code panel has
  `tabIndex={0}`, `role="region"`, and an aria-label.

Full details: [02 — Design tokens](02-DESIGN-TOKENS.md),
[03 — Typography](03-TYPOGRAPHY.md),
[06 — Component system](06-COMPONENT-SYSTEM.md).

---

## 6. Data model

`.data/pastes.db` (SQLite, WAL):

```sql
CREATE TABLE pastes (
  id TEXT PRIMARY KEY,
  slug TEXT,
  title TEXT,
  language TEXT NOT NULL DEFAULT 'plaintext',
  content TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER,
  delete_token_hash TEXT NOT NULL
);
CREATE INDEX pastes_expires_at_idx ON pastes (expires_at);
CREATE UNIQUE INDEX pastes_slug_idx ON pastes (slug);
```

- `getPaste` resolves `id = ? OR slug = ?` and cleans expired rows.
- `publicPathTaken(value, excludeId?)` checks both columns.
- Existing databases are migrated with `ALTER TABLE … ADD COLUMN slug TEXT`.
- The connection is cached on `globalThis.__pasteDatabase`; restart after schema
  changes.

Full details: [11 — API and data](11-API-AND-DATA.md).

---

## 7. Verification log

### Automated

- `npx tsc --noEmit` — pass.
- `npm run lint` — pass.
- `npm run build` — pass (Next 16, partial prerender for the paste route).
- API matrix (under the old `/p/` prefix, same handlers): create by id/slug,
  duplicate 409, short 400, sanitization, patch 200/401/409, clear slug, delete
  204, random link, 1-hour TTL, explicit language ignored.
- UI E2E: create with slug, open, owner bar, edit slug, URL/label/raw update, old
  slug becomes the 404 card, delete.
- Focus: real Tab key yields `2px solid rgb(240,120,67)` with `-2px` offset on
  the editor; the code panel is focusable with the same inset ring.
- No console errors; no horizontal overflow on home, paste, or 404 at desktop.

### Root-URL change (2026-12-09)

- API: create returns `/<slug>`; `/<slug>` page and raw return `200`;
  `/p/<slug>` now returns `404`; duplicate `409`; short slug `400`.
- Patch returns `/<edited-slug>`; the old slug renders the missing card; clearing
  returns `/<id>`; delete `204`; random create returns `/<id>`.
- UI: home prefix is `/` (no `/p/` text); create navigates to `/<slug>`; owner
  bar shows `/<ending>`; raw href is `/<slug>/raw`; edit updates URL and raw,
  and the old slug becomes the missing card.
- No console errors; no horizontal overflow.
- `npm run build` routes: `/[id]`, `/[id]/raw`, `/api/pastes`,
  `/api/pastes/[id]`.
- `npx tsc --noEmit` and `npm run lint` pass after the route move.

---

## 8. Known issues and limitations

| Issue | Impact | Possible fix |
|---|---|---|
| `/missing` returns HTTP 200 with the 404 card | Crawlers/status checks see success | Use `notFound()` / a not-found boundary after the DB lookup |
| Copy feedback and inline errors are not announced | Screen-reader feedback is incomplete | Add a polite `aria-live` region |
| Delete uses native `confirm()` / `alert()` | Visual mismatch with the design | Build a small dialog primitive |
| Rate limit is in-memory | Per-instance only; resets on restart | Shared store (Redis/DB) |
| Expired rows only clean on read | Stale rows can remain indefinitely if unread | Periodic cleanup job |
| SQLite on local disk | Not suitable for ephemeral serverless disks | Hosted database behind `db.ts` |
| No test suite | Regressions rely on manual checks | Add route/unit tests (Vitest) and Playwright |
| Slug edits invalidate the old shared link | Expected, but recipients may be confused | Show a copy prompt after save |
| No reserved-slug list | A slug can shadow a future top-level page | Reserve known routes before adding pages |

---

## 9. Next steps

1. Add `aria-live` for copy success and inline errors.
2. Return a real 404 for missing pastes (`notFound()` after the Suspense lookup),
   with a styled not-found boundary.
3. Add automated tests for slug validation and the create/patch/delete contract.
4. Consider a small confirmation dialog instead of `window.confirm`/`alert`.
5. If deploying beyond one instance, move rate limiting and persistence to shared
   services.

---

## 10. File map

```
src/app/
  layout.tsx                 fonts, header/footer shell, metadata
  page.tsx                   home / editor
  [id]/page.tsx              paste view (id or slug, streamed)
  [id]/raw/route.ts          raw text
  api/pastes/route.ts        POST create
  api/pastes/[id]/route.ts   GET / PATCH slug / DELETE
  globals.css                tokens, focus, container, Shiki CSS
src/components/
  SiteHeader.tsx             brand + nav
  SiteFooter.tsx             footer
  PasteEditor.tsx            create form, line numbers, link ending
  PasteView.tsx              paste layout, metadata, code card
  PasteToolbar.tsx           copy link/code, download, raw
  PasteOwnerBar.tsx          edit link / delete (token-gated)
src/lib/
  db.ts                      SQLite schema, lookup, expiry cleanup
  detect.ts                  language detection
  highlight.ts               Shiki singleton, github-light
  id.ts                      ids, tokens, SHA-256 + timingSafeEqual
  languages.ts               27 languages, labels, PASTE_TTL_MS
  slug.ts                    normalize / clean / validate
doc/                         this documentation set
```

---

## 11. Update protocol

When changing the project:

1. Read [10 — AI agent instructions](10-AI-AGENT-INSTRUCTIONS.md).
2. Make the change in the smallest consistent way.
3. Run type check, lint, build, and the relevant manual flows.
4. Update the affected numbered doc **and** this file:
   - add a decision to the log if a rule changed,
   - update invariants and the file map if structure changed,
   - append to the verification log,
   - adjust known issues / next steps.
5. Restart `next dev` if the schema, a global cache, or the Shiki theme changed.

Do not delete this file to "start over". Append, correct, and date the changes.
