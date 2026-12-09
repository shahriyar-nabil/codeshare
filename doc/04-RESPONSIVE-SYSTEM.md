# 04 — Responsive system

## 1. Philosophy

Reason mobile-first, then enhance. The product is a single-column tool: the paste
editor and the code panel must remain usable and readable at 320–360px without
horizontal page scrolling. Responsive work must preserve content order, tap
target size, and code readability.

## 2. Breakpoints

| Breakpoint | Where | Behavior |
|---|---|---|
| `620px` | `globals.css` container query | Container gutter drops from 48px total to 32px total |
| `640px` (`sm`) | Tailwind utilities | Header/nav gaps widen; footer switches to a row; padding increases |
| `768px` (`md`) | Tailwind utilities | Header 68px → 78px; page vertical padding 40px → 56px |

Do not add arbitrary breakpoints. Add one only when a layout genuinely breaks.

## 3. Container

```css
.container {
  width: min(1120px, calc(100% - 48px));
  margin-inline: auto;
}

@media (max-width: 620px) {
  .container {
    width: min(1120px, calc(100% - 32px));
  }
}
```

Every page section uses this wrapper. Do not create a second max-width system.

## 4. Layout behavior

### Header
- Mobile: 68px tall, brand left, Home + "New paste" pill right.
- ≥768px: 78px tall. Same structure; only spacing grows.
- Never hide the primary "New paste" action on small screens.

### Home / editor
- Page padding: `py-10` mobile, `md:py-14`.
- Intro block is capped at `max-w-[630px]`.
- Editor height: `48vh` with `min-h-[320px]`; it must not collapse on short
  viewports.
- The mock-window title row, link-ending row, stats row, and submit button wrap
  independently. The submit button stays visible without scrolling inside the
  form.
- The line-number gutter is fixed at 56px (`w-14`) and scrolls in sync with the
  textarea.

### Paste page
- Header block wraps: title/metadata on the left, toolbar on the right.
- Toolbar buttons wrap (`flex-wrap`); they never shrink below their label width.
- The code panel scrolls horizontally inside its card; the page itself must not.
- Owner bar wraps between its explanation and its actions.
- The edit-link form wraps the `/` input and Save button below the label.

### 404 / expired card
- Centered, `max-w-lg`, 18px card, generous padding (40px). Buttons remain
  full-size; the card never forces horizontal scrolling.

## 5. Tap targets and touch

- All buttons use vertical padding that yields ~36–40px height; primary submit is
  ~42px.
- Do not place actions closer than 8px apart.
- Inputs are at least 36px tall; the link-ending input is 40px where it is the
  main control.
- Hover-only affordances are not allowed: focus and active states must exist.

## 6. Verification

For every layout change, check at least:

- 320px, 360px, 390px widths,
- one tablet width (~768px),
- desktop (~1280px).

Confirm `document.documentElement.scrollWidth === clientWidth` (no horizontal
overflow) and that the editor, toolbar, owner bar, and code panel are all usable.
