# CodeShare documentation

This folder is the design and engineering documentation for **CodeShare**, the
anonymous code pastebin in this repository. It is the working source of truth for
the project's visual system and behavior.

## What CodeShare is

Paste code, get a short read-only link. Every paste is syntax highlighted,
anonymous, and expires **1 hour** after creation. The creator can choose a custom
link ending (`/my-snippet`), edit it later, or delete the paste with a
device-local token.

## Read in this order

1. [01 — Design philosophy](01-DESIGN-PHILOSOPHY.md)
2. [02 — Design tokens](02-DESIGN-TOKENS.md)
3. [03 — Typography](03-TYPOGRAPHY.md)
4. [04 — Responsive system](04-RESPONSIVE-SYSTEM.md)
5. [05 — Page architecture](05-PAGE-ARCHITECTURE.md)
6. [06 — Component system](06-COMPONENT-SYSTEM.md)
7. [07 — Interactions and motion](07-INTERACTIONS-AND-MOTION.md)
8. [08 — Content and product rules](08-CONTENT-AND-PROJECT-RULES.md)
9. [09 — Accessibility and quality](09-ACCESSIBILITY-AND-QUALITY.md)
10. [10 — AI agent instructions](10-AI-AGENT-INSTRUCTIONS.md)
11. [11 — API and data](11-API-AND-DATA.md)
12. [12 — Testing and operations](12-TESTING-AND-OPERATIONS.md)
13. [MEMORY](MEMORY.md) — current state, decisions, known issues, next steps

## Source of truth

- **Visual tokens:** `src/app/globals.css` (mirrored in
  [02 — Design tokens](02-DESIGN-TOKENS.md)).
- **Routes and behavior:** `src/app/`, `src/components/`, `src/lib/`.
- **Product decisions:** [MEMORY](MEMORY.md).
- **Root overview:** `README.md`.

If documentation and code disagree, inspect the code, preserve the approved
light design, then update both the code and the relevant doc deliberately. Do not
"fix" the design toward a fashionable direction that contradicts these files.

## Current stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 App Router (Turbopack, Cache Components) |
| UI | React 19 + TypeScript |
| Styling | Tailwind CSS 4 + shared CSS in `globals.css` |
| Data | SQLite via Node's built-in `node:sqlite` at `.data/pastes.db` |
| Highlighting | Shiki, `github-light`, server-rendered |
| Detection | Heuristics + `highlight.js/lib/common` |
| Fonts | Manrope, DM Sans, DM Mono via `next/font/google` |

## The five non-negotiables

1. Light theme only. No dark mode.
2. Every paste expires 1 hour after creation. No expiry controls.
3. Language is detected server-side. No language picker.
4. Anonymous: no accounts, read-only links, device-local delete token.
5. Use the off-white / white / charcoal / single-orange visual system in
   [02 — Design tokens](02-DESIGN-TOKENS.md).
