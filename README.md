# CodeShare

**A fast, anonymous code pastebin.** Paste a snippet, get a short link, and share it as a clean, syntax-highlighted, read-only page. No account required, and every link cleans itself up after an hour.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-node%3Asqlite-003B57?logo=sqlite&logoColor=white)

---

## Why CodeShare

Sharing code should not require an account, a repository, or a formatting dance. CodeShare takes a snippet, detects the language on the server, highlights it with Shiki, and returns a short link that expires automatically. The creator keeps a device-local token that can edit the link ending or delete the paste.

- **Zero friction** — no sign-up, no cookies, no tracking.
- **Readable output** — 27 languages, auto-detected and highlighted server-side.
- **Custom links** — choose your own ending, like `/my-snippet`, and change it later.
- **Self-cleaning** — every paste expires one hour after creation.
- **Owner controls** — edit the link ending or delete the paste from the creating device.

## Features

| | |
|---|---|
| **Create** | Line-numbered editor, `Ctrl/Cmd + Enter` to submit, 500,000 character cap |
| **Share** | Root-level links (`/<id>` or `/<slug>`), copy link, copy code, download `.txt` |
| **Read** | Server-rendered Shiki highlighting, metadata bar, plain-text `/<segment>/raw` |
| **Customize** | Optional custom link ending, editable later from the owner bar |
| **Protect** | Hashed delete token stored in `localStorage`, `X-Delete-Token` on write requests |
| **Expire** | Mandatory 1-hour lifetime, expired rows removed on read |
| **Throttle** | 30 creates per minute per IP |

## Tech stack

- [Next.js 16](https://nextjs.org) — App Router, Turbopack, Cache Components / partial prerendering
- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS 4](https://tailwindcss.com)
- [Shiki](https://shiki.style) — server-side syntax highlighting
- [highlight.js](https://highlightjs.org) — language-detection heuristics
- SQLite via Node's built-in [`node:sqlite`](https://nodejs.org/api/sqlite.html) — no native dependencies

## How it works

```
Browser ──POST /api/pastes──▶ Route Handler
                                 │
                                 ├─ detect language (highlight.js + heuristics)
                                 ├─ generate random id + hashed delete token
                                 ├─ set expiresAt = now + 1 hour
                                 └─ insert into SQLite (.data/pastes.db)
                                 │
Browser ◀── { id, slug, url, deleteToken, expiresAt } ──┘
```

The public segment is the immutable random `id` or an optional unique `slug`. The database resolves either one. Delete and edit requests are authorized by the token, which is keyed to the internal `id` so renaming a link never breaks ownership.

### Routes

| Method | Route | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/pastes` | — | Create a paste |
| `GET` | `/api/pastes/:idOrSlug` | — | Paste metadata (id, slug, URL, language) |
| `PATCH` | `/api/pastes/:id` | `X-Delete-Token` | Set, change, or clear the link ending |
| `DELETE` | `/api/pastes/:id` | `X-Delete-Token` | Delete the paste |
| `GET` | `/:idOrSlug` | — | Highlighted paste page |
| `GET` | `/:idOrSlug/raw` | — | Raw content as `text/plain` |

`PATCH` and `DELETE` accept the internal id. An empty `slug` in `PATCH` reverts the link to `/<id>`.

**Link-ending rules:** 3–40 characters, lowercase `a–z`, `0–9`, and `-`; must start and end with a letter or number; unique across both ids and slugs. Input is normalized while typing.

## Getting started

**Requirements:** Node.js 22+ (for `node:sqlite`) and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Type-check the project |

## Data and storage

Pastes live in a local SQLite database at `.data/pastes.db`, created on first use and ignored by git. Delete the `.data` directory to reset all data.

```sql
CREATE TABLE pastes (
  id                TEXT PRIMARY KEY,
  slug              TEXT UNIQUE,
  title             TEXT,
  language          TEXT NOT NULL DEFAULT 'plaintext',
  content           TEXT NOT NULL,
  created_at        INTEGER NOT NULL,
  expires_at        INTEGER,
  delete_token_hash TEXT NOT NULL
);
```

The connection is cached on `globalThis`, and `node:sqlite` runs in-process — restart the dev server after schema changes.

> **Deployment note:** `.data/` must be on persistent storage. On a serverless host with an ephemeral filesystem, replace the driver in `src/lib/db.ts` with a hosted database. The in-memory rate limiter is also per instance; use a shared store when running more than one.

## Design system

The interface is a light-only system with a single warm accent:

- Off-white page `#FBFBFA`, white surfaces, charcoal ink `#171918`
- Accent `#F07843` with a soft tint `#FFF0E9`
- Manrope headings, DM Sans interface text, DM Mono labels and code
- 1120px container, 18px card radius, pill buttons, hairline borders
- Visible orange focus rings and `prefers-reduced-motion` support

## Project structure

```
src/
  app/
    page.tsx                  home / create editor
    [id]/page.tsx             highlighted paste view (id or slug)
    [id]/raw/route.ts         plain-text endpoint
    api/pastes/route.ts       create paste
    api/pastes/[id]/route.ts  metadata, link edit, delete
    globals.css               design tokens, focus, container, Shiki CSS
  components/
    SiteHeader.tsx            brand + navigation
    SiteFooter.tsx            footer
    PasteEditor.tsx           create form with line numbers and link ending
    PasteView.tsx             paste page layout
    PasteToolbar.tsx          copy / download / raw actions
    PasteOwnerBar.tsx         edit link ending / delete for the creating device
  lib/
    db.ts                     SQLite schema, id-or-slug lookup, expiry cleanup
    detect.ts                 automatic language detection
    id.ts                     ids, tokens, hashing, timing-safe compare
    highlight.ts              cached Shiki highlighter
    languages.ts              supported languages + paste lifetime
    slug.ts                   link-ending normalization and validation
doc/                          design system, architecture, API and ops docs
```

## Documentation

Detailed design and engineering notes live in [`doc/`](doc/):

- [`doc/README.md`](doc/README.md) — index and project overview
- [`doc/11-API-AND-DATA.md`](doc/11-API-AND-DATA.md) — API contracts and schema
- [`doc/12-TESTING-AND-OPERATIONS.md`](doc/12-TESTING-AND-OPERATIONS.md) — test matrix and runbook
- [`doc/MEMORY.md`](doc/MEMORY.md) — current state, decisions, and known limitations

## Known limitations

- Missing or expired pastes render the styled “missing” card with HTTP `200`.
- Copy and error feedback are visual only (no `aria-live` announcements yet).
- Delete uses the native `confirm()` / `alert()` dialog.
- Rate limiting and SQLite are single-instance concerns.

These and other follow-ups are tracked in [`doc/MEMORY.md`](doc/MEMORY.md).

## License

[MIT](LICENSE)
