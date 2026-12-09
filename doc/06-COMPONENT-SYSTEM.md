# 06 — Component system

Components live in `src/components/`. Shared visual primitives are CSS classes in
`src/app/globals.css`. Keep components small and consistent; do not introduce a
UI library for these patterns.

## 1. Global shell

### `SiteHeader`
- Server component.
- Sticky, `z-50`, off-white translucent background, bottom hairline border.
- 68px mobile / 78px ≥768px.
- Brand: orange `</>` in DM Mono + `CodeShare` in Manrope 800.
- Nav: `Home` text link and a dark pill `New paste`.
- No pathname-dependent state.

### `SiteFooter`
- Hairline top border, no fill.
- Left: `CodeShare — paste code, share a link.`
- Right: `ANONYMOUS · READ-ONLY LINKS` in DM Mono uppercase.
- Stacks on mobile, row on `sm`.

### `.container`
- `min(1120px, 100% - 48px)`, `32px` gutters ≤620px.
- Used by header, pages, and footer.

### `.eyebrow`
- DM Mono, 10px, 500, uppercase, `0.12em` tracking.
- Color is applied per use (usually `text-accent` or `text-soft`), not baked in.

## 2. Button recipes

There is no Button component; use these class recipes consistently.

| Kind | Classes | Usage |
|---|---|---|
| Primary pill | `rounded-full bg-ink px-5 py-2.5 text-[12px] font-bold text-surface hover:bg-ink-hover` | Create share link, Create a paste (404) |
| Small primary | `rounded-full bg-ink px-4 py-2 ...` | Save (edit link), header New paste |
| Secondary pill | `rounded-full border border-line bg-surface px-4 py-2 text-[12px] font-bold text-ink hover:border-soft hover:bg-paper` | Copy code, Download, Raw, Edit link |
| Destructive outline | `rounded-full border border-accent px-4 py-2 text-[12px] font-bold text-accent hover:bg-accent-soft` | Delete paste |
| Quiet text link | `text-[12px] font-semibold text-muted hover:text-ink` | Back link |

All interactive elements keep a visible focus ring. Do not remove outlines.

## 3. `PasteEditor` (client)

State: `content`, `title`, `slug`, `submitting`, `error`.

Structure:

- `<form>` card: white, 18px, hairline border, `overflow-hidden`.
- Window bar: three neutral dots (`bg-line`) + title input. The dots are
  decorative (`aria-hidden`).
- Code row: fixed gutter `<pre>` + `<textarea class="editor-input">`.
  - Gutter scrolls with the textarea via `onScroll`.
  - `Ctrl/Cmd + Enter` submits.
  - Spellcheck/autocorrect/autocapitalize off.
- Link-ending row: label `Link ending`, `/` prefix, input normalized with
  `normalizeSlugInput`, helper "Optional — blank uses a random link".
- Footer row: mono stats (`chars · lines`) + `Expires in 1 hour`, then the
  primary submit pill.
- Error strip: `bg-accent-soft` with `text-ink`.

Behavior:

- Validates empty, size, and slug before submitting.
- Sends `{ content, title?, slug? }`.
- Stores the delete token under the internal id.
- Navigates to the server-returned `url`.

## 4. `PasteToolbar` (client)

Props: `id` (public segment: slug or internal id), `title`, `content`.

- **Copy link**: `${origin}/${id}`.
- **Copy code**: raw content.
- **Download**: `.txt` blob; filename sanitized from title/id.
- **Raw**: `/${id}/raw`, opened in a new tab.
- Copy feedback swaps the label for 1.6s (`Link copied!`, `Copied!`).

## 5. `PasteView`

Props: `id`, `slug`, `title`, `language`, `content`, `createdAt`, `expiresAt`,
`html`.

- Computes `publicId = slug ?? id` and passes it to the toolbar.
- Renders back link, H1, metadata, toolbar, code card, owner bar.
- Code card: window bar with three dots + `languageLabel(language)` in DM Mono;
  body is `.code-surface` with `dangerouslySetInnerHTML` of the server-rendered
  Shiki HTML.
- The code panel is `tabIndex={0}`, `role="region"`, and has an
  `aria-label="<Language> code"` so keyboard users can scroll it.
- No client code execution: the HTML comes from Shiki, not from `eval`.

## 6. `PasteOwnerBar` (client)

Props: `id` (immutable internal id), `slug` (current custom ending).

- Reads the token from `localStorage` with `useSyncExternalStore`
  (`codeshare:token:<id>`). Renders nothing when absent.
- Shows `You created this paste on this device. /<current>`.
- **Edit link** toggles an inline form:
  - `/` prefix, input normalized while typing.
  - Blank means "remove the custom ending" and reverts to the random id.
  - Client validation via `slugProblem`; server errors (409/400) are shown in an
    `accent-soft` strip.
  - `PATCH /api/pastes/<id>` with `x-delete-token`.
  - On success: update local slug, `router.replace(url)`, `router.refresh()`.
- **Delete paste** asks for confirmation, calls `DELETE`, removes the token, and
  navigates home.

## 7. Code rendering (`.code-surface`)

- Shiki `github-light`, server-side.
- The wrapper is transparent; the card supplies the white surface.
- `.shiki` handles horizontal overflow and uses DM Mono at 13px/1.7.
- Line numbers are CSS counters on `.line::before`, `--soft`, non-selectable.
- `tab-size: 2`.
- The panel keeps the inset focus ring from `.code-surface:focus-visible`.

## 8. Composition rules

- Cards use `rounded-card` (18px) and `border-line`; inner panes use
  `rounded-window` (12px).
- Do not nest cards inside cards without a functional reason.
- Keep window dots neutral (`bg-line`); never use red/yellow/green traffic lights.
- Metadata goes in DM Mono, 10–12px, `--soft`.
- Use `aria-hidden` for decorative dots and separators.
