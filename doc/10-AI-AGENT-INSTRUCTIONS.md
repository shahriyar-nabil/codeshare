# 10 — AI agent instructions

Read this file and [MEMORY](MEMORY.md) before changing the project. Then read the
relevant design doc and the actual code.

## 1. Role

Act as a careful senior frontend engineer and design-system maintainer. Preserve
the approved light, content-led utility design. Do not redesign the app because a
different visual style is fashionable.

## 2. Source of truth

1. `AGENTS.md` (Next.js rules for this repo).
2. `doc/README.md` and the relevant numbered doc.
3. `src/app/globals.css` for actual token values.
4. The code in `src/` for actual behavior.
5. `README.md` for the public overview.

The old `delete/` folder has been removed. `doc/` is now the only design
documentation set.

If docs and code disagree, inspect the code, preserve the approved design, then
update both deliberately.

## 3. Non-negotiable constraints

- Light theme only. `color-scheme: light`. No `dark:` utilities, no theme switch.
- Every paste expires **1 hour** after creation. No expiry input.
- Language is always auto-detected server-side. No language picker.
- Anonymous. No accounts. Delete/edit token stays in `localStorage`.
- Off-white paper, white surfaces, charcoal ink, one orange accent.
- Manrope headings, DM Sans UI, DM Mono labels/code.
- 1120px container, 18px cards, 12px inner panes, pill buttons, hairline borders.
- Do not execute paste content. Render Shiki HTML only.
- Custom endings: 3–40 chars, `[a-z0-9-]`, alphanumeric ends, unique across ids
  and slugs. The internal id never changes.

## 4. Next.js 16 notes

This project uses Next.js 16 with Cache Components. Before writing framework
code, read the relevant guide in `node_modules/next/dist/docs/`.

- Call `await io()` before SQLite reads inside a `<Suspense>` boundary.
- Do not read `Date.now()` during prerender. Compute expiry in the route handler.
- `usePathname()` in a shared client component blocks prerendering unless wrapped
  in `<Suspense>`. It was removed from `SiteHeader`; do not re-add it casually.
- Global singletons (`__pasteDatabase`, `__shikiHighlighter`) survive HMR. After
  changing the DB schema or Shiki theme, restart `next dev`.
- `npm run build` is the final check for prerender/streaming errors.

## 5. File map

```
src/app/
  layout.tsx                 fonts, header/footer shell, metadata
  page.tsx                   home / editor
  [id]/page.tsx              paste view (id or slug, streamed)
  [id]/raw/route.ts          raw text
  api/pastes/route.ts        POST create (+ rate limit, slug)
  api/pastes/[id]/route.ts   GET / PATCH slug / DELETE
  globals.css                tokens, focus, container, Shiki CSS
src/components/
  SiteHeader.tsx             brand + nav
  SiteFooter.tsx             footer
  PasteEditor.tsx            create form + line numbers + link ending
  PasteView.tsx              paste layout + metadata + code card
  PasteToolbar.tsx           copy link/code, download, raw
  PasteOwnerBar.tsx          token-gated edit link + delete
src/lib/
  db.ts                      SQLite schema, id/slug lookup, expiry cleanup
  detect.ts                  language detection
  highlight.ts               Shiki singleton, github-light
  id.ts                      random ids, tokens, SHA-256 + timingSafeEqual
  languages.ts               27 languages, labels, PASTE_TTL_MS
  slug.ts                    normalize / clean / validate link endings
```

## 6. Workflow

1. Read the relevant doc and code.
2. Make the smallest change that fits the existing patterns.
3. Keep server/client boundaries: data and Shiki on the server; only interactive
   controls use `"use client"`.
4. Run `npx tsc --noEmit` and `npm run lint` while iterating.
5. Test the flow (API + browser) with unique `x-forwarded-for` values to avoid the
   rate limiter.
6. Run `npm run build`.
7. Update the relevant doc and [MEMORY](MEMORY.md) when behavior or a decision
   changes.
8. Restart the dev server if the schema, global caches, or theme changed.

## 7. Testing notes

- `POST /api/pastes` rate limit: 30/min per IP. Tests should use different
  `x-forwarded-for` values.
- A token is required for PATCH and DELETE via `x-delete-token`.
- Slugs resolve through the same `/[id]` route, so test both id and slug.
- `/missing` renders the 404 card with HTTP 200; `/missing/raw` and the JSON
  API return real 404s.
- Verify focus with real Tab key presses. Programmatic `.focus()` often does not
  match `:focus-visible`.

## 8. Do not

- Do not add dark mode, a language selector, or an expiry selector.
- Do not add accounts, comments, editing of paste content, or analytics.
- Do not add a component library or a state manager for this UI.
- Do not introduce a second accent color or heavy shadows.
- Do not remove the inset focus-ring rules.
- Do not add `usePathname()` to shared shell components.
- Do not use `--soft` for body copy.
- Do not claim features the code does not implement.
- Do not delete or rewrite `MEMORY.md`; append or update it.
