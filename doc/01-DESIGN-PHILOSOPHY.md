# 01 — Design philosophy

## 1. Identity

CodeShare is a **small, trustworthy utility for sharing code**. It is not a SaaS
dashboard, a marketing site, a developer social network, or a portfolio.

The interface should feel like a well-made editorial tool: quiet paper, precise
type, one warm accent, and nothing between the user and the paste. The visual language survives from the original design profile, now maintained
in this `doc/` set; the product supplies the structure.

## 2. Core goals

1. **One job, obvious** — paste code, create a link, read the result.
2. **Code is the content** — the editor and the rendered snippet are the main
   visual objects, not decoration.
3. **Fast and calm** — minimal choices, immediate feedback, no setup.
4. **Trustworthy** — clear expiry, honest copy, no hidden account requirement.
5. **Consistent** — the same header, footer, container, type scale, and button
   shapes on every route.
6. **Readable on any screen** — no horizontal page scrolling, clear tap targets,
   wrappable toolbars.

## 3. Character

- **Paper-like, not glossy.** Off-white page, white surfaces, hairline borders.
- **Editorial, not corporate.** Manrope headings, DM Sans prose, DM Mono only
  for technical labels and code.
- **Warm, not playful.** A single orange accent marks focus, expiry, and small
  brand details. It is never used for long body copy.
- **Window-shaped.** The editor and the rendered paste use a restrained
  mock-window bar with three neutral dots. It signals "code" without becoming a
  fake terminal.

## 4. What the accent is for

Use `--accent` (`#F07843`) for:

- focus rings,
- the `</>` brand mark,
- the home eyebrow dot/label treatment,
- the expiry timestamp,
- destructive outline actions,
- soft error/highlight backgrounds (via `--accent-soft`).

Do not use orange for headings, body text, large fills, or every interactive
element. Dark ink is the primary action color.

## 5. Explicit non-goals

- No dark mode or theme switch.
- No language selector: detection is automatic.
- No expiry selector: every paste lives 1 hour.
- No accounts, profiles, comments, or social features.
- No fake terminals, scanlines, gradients, glassmorphism, or decorative motion.
- No dashboard chrome (sidebars, stat cards, breadcrumbs) for a single-purpose
  tool.
- No portfolio pages: the site is the pastebin.

## 6. Definition of done

A change is finished when:

- It preserves the light token system and the single-accent rule.
- The primary action is still obvious at 360px width.
- Keyboard focus is always visible and never clipped.
- `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass.
- The create / open / copy / raw / edit-link / delete flow still works.
- [MEMORY](MEMORY.md) is updated if behavior or decisions changed.
