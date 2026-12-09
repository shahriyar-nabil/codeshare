# 02 — Design tokens

The implementation source of truth is `src/app/globals.css`. Keep this file and
that stylesheet in sync.

## 1. Color palette

| Token | Value | Tailwind name | Usage |
|---|---|---|---|
| `--bg` | `#FBFBFA` | `bg-paper` | Page background, editor gutter, window bars |
| `--surface` | `#FFFFFF` | `bg-surface` | Cards, editor body, buttons on paper |
| `--ink` | `#171918` | `text-ink` / `bg-ink` | Primary text, primary buttons, footer |
| `--ink-hover` | `#303633` | `hover:bg-ink-hover` | Primary button hover |
| `--muted` | `#666D69` | `text-muted` | Body copy, secondary UI |
| `--soft` | `#909793` | `text-soft` | Metadata, captions, line numbers, placeholders |
| `--line` | `#E8EAE7` | `border-line` | Borders and dividers |
| `--accent` | `#F07843` | `text-accent` / `bg-accent` | Focus, brand detail, expiry, destructive action |
| `--accent-soft` | `#FFF0E9` | `bg-accent-soft` | Error strips, selected text, soft highlights |
| `--green` | `#E9F3E9` | `bg-green` | Reserved support surface |
| `--blue` | `#EDF2F8` | `bg-blue` | Reserved support surface |
| `--online` | `#64A878` | `bg-online` | Small "live" dot in the home eyebrow |

Rules:

- Body text is `--ink` or `--muted`. Never use `--soft` for paragraphs.
- Orange is an accent. Do not use it as a default text color or for large fills.
- Selection is `--accent-soft` background with `--ink` text.
- The light theme is enforced with `color-scheme: light`; do not add
  `prefers-color-scheme` branches.

## 2. Shape, spacing, and elevation

| Token / value | Usage |
|---|---|
| `--radius: 18px` (`rounded-card`) | Cards, editor shell, owner bar, 404 card |
| `12px` (`rounded-window`) | Inner controls: window bars, inputs, small panels |
| `9999px` (`rounded-full`) | All buttons and pills |
| `--max: 1120px` | Container max width |
| `48px` total gutter | Desktop: `calc(100% - 48px)` |
| `32px` total gutter | ≤620px: `calc(100% - 32px)` |
| `#1820190D` card shadow | Only on the paste code card and 404 card: `0 12px 30px` |

The site is mostly flat. Borders do the structural work; shadows are rare and
very soft. Do not add drop shadows to buttons or inputs.

## 3. Focus system

Global default:

```css
:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 3px;
}
```

Inside clipped surfaces (the editor textarea and the code panel):

```css
.editor-input:focus-visible,
.code-surface:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}
```

Why: the editor card and the code card use `overflow-hidden`, so an outward ring
gets cropped. The inset 2px ring stays fully visible. Keep the
`.editor-input` class on the textarea and the `.code-surface` class on the code
panel; do not replace them with bare `outline-none` without an equivalent
replacement.

## 4. Surfaces and borders

- Page: `--bg`, no texture.
- Primary card: `--surface`, `1px solid --line`, radius 18px.
- Secondary inset: `--bg` with a `--line` border (window bars, gutter, inputs).
- Header: `bg-paper/85` + `backdrop-blur-md` + bottom `--line` border.
- Footer: top `--line` border, no background fill.

## 5. Do / don't

| Do | Don't |
|---|---|
| One white card on off-white paper | Stacked gradient panels |
| Hairline `#E8EAE7` borders | Heavy gray borders or shadows |
| Dark pill for the primary action | Orange primary fills |
| Orange only for focus/expiry/brand/errors | Orange headings and paragraphs |
| 18px cards, 12px inner controls | Mixed arbitrary radii |
| System light theme | A dark-mode toggle or `dark:` utilities |
