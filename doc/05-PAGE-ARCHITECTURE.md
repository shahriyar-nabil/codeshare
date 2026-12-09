# 05 — Page architecture

CodeShare has one product surface, one detail surface, and a small API. All
routes share the same header, footer, container, type scale, and color tokens.

## 1. Route map

| Route | Type | Purpose |
|---|---|---|
| `/` | Static shell + client editor | Create a paste |
| `/[id]` | Partial prerender + streamed data | View a paste by id **or** slug |
| `/[id]/raw` | Dynamic route handler | Plain-text paste content |
| `/api/pastes` | Route handler | Create a paste |
| `/api/pastes/[id]` | Route handler | Metadata, edit link ending, delete |

`[id]` is the URL segment. It may be the immutable internal id or the custom
slug; the database resolves either.

## 2. Global shell

`src/app/layout.tsx`:

- `<SiteHeader />` — sticky, 68/78px, brand + Home + New paste.
- `<main>` — supplied by each page.
- `<SiteFooter />` — hairline top border, copyright line, mono metadata.

The layout loads Manrope, DM Sans, and DM Mono and applies the body background
and text color. It never renders a theme switch.

## 3. Home — `/`

Purpose: get from code to link in one screen.

Section order:

1. **Header** (global).
2. **Intro block**
   - Orange DM Mono eyebrow with a small green dot: `Paste · Share · Read`.
   - H1: `Create a paste`.
   - Short muted explanation: short link, syntax highlighted, read-only, no
     account.
3. **`PasteEditor`**
   - Window bar: three neutral dots + optional title input (`Untitled paste`
     placeholder).
   - Code area: line-number gutter + textarea. Placeholder includes the
     Ctrl/Cmd + Enter tip.
   - Link-ending row: optional custom ending with a `/` prefix, normalized while
     typing, helper text "Optional — blank uses a random link".
   - Footer row: character/line count + `Expires in 1 hour`; dark pill
     `Create share link`.
   - Error strip appears below the form in `accent-soft`.
4. **Footer** (global).

Submission:

- Client validates non-empty content and the 500,000 character cap.
- Client validates a custom slug (3–40 chars, lowercase letters/numbers/dashes).
- `POST /api/pastes` returns `{ id, slug, url, deleteToken, expiresAt }`.
- The token is stored under `codeshare:token:<internal id>` in `localStorage`.
- The router navigates to the returned `url` (slug when present, otherwise id).

## 4. Paste page — `/[id]`

Purpose: read and share the paste.

Server flow (`src/app/[id]/page.tsx`):

1. `await io()` marks the SQLite read as request-time under Cache Components.
2. `getPaste(segment)` resolves by id or slug and deletes an expired row on read.
3. Missing/expired → `PasteMissing` card (see §6).
4. `highlightCode(content, language)` renders Shiki HTML.
5. `PasteView` renders the header, toolbar, code card, and owner bar.

Content order:

1. Back link: `← Create a new paste`.
2. H1: title or `Untitled paste`.
3. Metadata row: lines · characters · created time · `expires …` in orange.
4. Toolbar: `Copy link`, `Copy code`, `Download`, `Raw`.
5. Code card: window bar with language label; Shiki `github-light` output with
   line numbers; scrollable and keyboard-focusable.
6. Owner bar, only when the device has a token for this paste.

Current behavior: a missing paste renders the 404-style card with HTTP **200**,
because the page shell has already streamed. `/raw` and the JSON API return real
404s. This is documented in [MEMORY](MEMORY.md) as a known limitation.

## 5. Raw — `/[id]/raw`

- Resolves id or slug.
- Returns untouched content as `text/plain; charset=utf-8`.
- `content-disposition: inline` with a sanitized filename based on title or id.
- `cache-control: no-store`.
- Missing/expired → plain-text `Paste not found.\n` with status 404.

## 6. Missing / expired card

Rendered by `/[id]` when no row is found:

- Orange DM Mono `404` eyebrow.
- H1: `This paste doesn't exist or has expired.`
- Muted guidance: double-check the link or create a fresh paste.
- Dark pill `Create a paste` → `/`.
- White 18px card with the soft card shadow, centered at `max-w-lg`.

## 7. Navigation rules

- The header brand and Home link both go to `/`.
- `New paste` always goes to `/`.
- There is no active-link state in the header. `usePathname()` was removed
  because it blocked prerendering under Cache Components; do not re-add it
  without a `<Suspense>` boundary and a product reason.
- The paste page back link goes to `/`.
