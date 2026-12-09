# 09 — Accessibility and quality

## 1. Semantics

- `<header>` for the site header, `<nav>` for navigation, `<main>` for page
  content, `<article>` for the paste view, `<footer>` for the footer.
- One `<h1>` per page. Home: `Create a paste`. Paste: title or `Untitled paste`.
- The 404 state uses an `<h1>` inside the card; it is the page's only H1.
- Buttons are `<button>`; navigation is `<a>`/`<Link>`; raw opens with
  `target="_blank"` and `rel="noopener noreferrer"`.
- Decorative window dots and separators are `aria-hidden="true"`.

## 2. Forms and labels

- Title input: `aria-label="Paste title (optional)"` and a visible placeholder.
- Code textarea: `aria-label="Code to share"`.
- Link-ending input: visible `<label for="slug">Link ending</label>`.
- Owner edit input: visible `<label for="paste-slug">Link ending</label>`.
- Errors are rendered as text next to the form. Buttons expose loading states by
  label (`Creating…`, `Saving…`, `Deleting…`) and `disabled`.

## 3. Keyboard

- Every action is reachable by Tab and activatable with Enter/Space.
- Reading order matches visual order; no positive `tabindex`.
- The code panel has `tabIndex={0}` so its horizontal overflow can be scrolled by
  keyboard. It also has `role="region"` and `aria-label="<Language> code"`.
- `Ctrl/Cmd + Enter` creates a paste from the textarea.
- Native `confirm()`/`alert()` handle their own focus behavior.
- The editor gutter is `aria-hidden` and `select-none`; line numbers are
  decorative.

## 4. Focus visibility

- Global: `outline: 3px solid var(--accent); outline-offset: 3px`.
- Clipped surfaces: `outline: 2px solid var(--accent); outline-offset: -2px` on
  `.editor-input` and `.code-surface`.
- Never set `outline: none` without an equally visible replacement.
- Focus rings are verified with real keyboard Tab, not programmatic `.focus()`
  (browsers only apply `:focus-visible` for keyboard interaction on most
  controls).

## 5. Contrast and reading

- Primary text `#171918` on `#FBFBFA`/`#FFFFFF` is high contrast.
- Body `#666D69` on white is suitable for normal text.
- `#909793` is reserved for non-essential metadata, captions, placeholders, and
  line numbers. Do not use it for prose.
- Orange `#F07843` is used for focus, expiry, small brand details, and destructive
  outlines. It is not used for long text.
- Code colors come from `github-light`; the pre background is transparent over
  white.
- Do not rely on color alone: expiry is also labeled "expires"; errors are text,
  not just a tinted strip.

## 6. Motion and preferences

- `prefers-reduced-motion: reduce` disables smooth scrolling and effectively
  removes transitions/animations.
- No autoplaying motion, no carousels, no parallax.

## 7. Performance and quality gates

- Server-render Shiki HTML; do not ship a highlighter to the client.
- Use `await io()` before SQLite reads inside the Suspense boundary.
- Keep the client bundle small: only the editor, toolbar, and owner bar are
  client components.
- Before shipping:
  - `npx tsc --noEmit`
  - `npm run lint`
  - `npm run build`
  - no console errors on `/`, `/<slug>`, `/missing`
  - no horizontal overflow at 320px/390px/desktop
  - keyboard-only pass through create → copy → edit link → delete

## 8. Known accessibility gaps

- Copy success and inline errors are not announced via `aria-live`.
- Delete uses native `confirm()` and errors use native `alert()`.
- A missing paste returns HTTP 200 with the 404 card (streaming constraint).
- There is no skip link; the header has only two navigation links.

These are tracked in [MEMORY](MEMORY.md). Fix them deliberately, not by adding
ARIA everywhere.
