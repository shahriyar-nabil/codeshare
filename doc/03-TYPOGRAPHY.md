# 03 — Typography

## 1. Families and roles

| Family | Variable | Tailwind | Role |
|---|---|---|---|
| **Manrope** | `--font-heading` | `font-display` | Brand wordmark, page titles, paste titles, headings |
| **DM Sans** | `--font-body` | `font-sans` (default on `body`) | Body copy, navigation, buttons, all general UI |
| **DM Mono** | `--font-technical` | `font-mono` | Eyebrows, metadata labels, code, link endings |

Loaded with `next/font/google` in `src/app/layout.tsx`:

```ts
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const dmMono = DM_Mono({ weight: ["400", "500"], variable: "--font-dm-mono", subsets: ["latin"] });
```

Do not add a fourth family. Do not use DM Mono for paragraphs; it is a technical
detail, not a body voice.

## 2. Scale in use

| Element | Size | Weight | Line height | Tracking |
|---|---|---|---|---|
| Brand `CodeShare` | 20px | 800 Manrope | — | `-0.03em` |
| Home H1 | `clamp(34px, 4.5vw, 46px)` | 800 Manrope | 1.05 | `-0.045em` |
| Paste H1 | `clamp(26px, 3vw, 32px)` | 800 Manrope | 1.1 | `-0.03em` |
| 404 H1 | 22px | 800 Manrope | 1.2 | `-0.02em` |
| Intro / body | 15px | 400 DM Sans | 1.75 | normal |
| Navigation | 13px | 600 DM Sans | — | normal |
| Buttons | 12px | 700 DM Sans | — | normal |
| Metadata | 12px | 400 DM Sans | — | normal |
| Owner bar | 12px | 400 DM Sans | — | normal |
| Eyebrow / labels | 10px | 500 DM Mono | — | `0.12em`, uppercase |
| Editor code | 13px | 400 DM Mono | 24px | normal |
| Rendered code | 13px | 400 DM Mono | 1.7 | normal |
| Footer | 12px | 400 DM Sans | — | normal |
| Footer metadata | 10px | 500 DM Mono | — | `0.12em`, uppercase |

## 3. Hierarchy rules

- One `<h1>` per page. The home page H1 is "Create a paste"; the paste page H1 is
  the paste title, falling back to "Untitled paste".
- Use size, weight, and spacing for hierarchy — not extra colors.
- Headings are always `--ink`; metadata is `--soft`; body is `--muted`.
- Keep the display tracking tight and the body tracking normal. Do not letterspace
  headings outward.
- Eyebrows are the only widely letterspaced text. Keep them short (1–4 words).
- Long titles truncate in the paste header (`truncate`); do not let them wrap the
  toolbar.

## 4. Numerals and code

- Line numbers, character counts, line counts, expiry times, and link endings use
  DM Mono.
- Line numbers are rendered with a CSS counter on Shiki lines, right-aligned,
  `--soft`, with a hairline divider. They are decorative and not selectable.
- Use `toLocaleString()` for counts (thousands separators).
- Dates use `toLocaleString()` in the viewer's locale. Expiry is shown in the
  same locale and marked with `--accent`.

## 5. Avoid

- Font weights outside the loaded ranges (Manrope 400–800, DM Sans 400–700,
  DM Mono 400/500).
- All-caps body copy.
- More than one accent-colored line in a block of text.
- Mono for labels longer than a few words.
