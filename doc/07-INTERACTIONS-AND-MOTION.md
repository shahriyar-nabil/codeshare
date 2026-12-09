# 07 — Interactions and motion

## 1. Principle

Interactions should be quick, obvious, and calm. Feedback belongs next to the
action. Motion is limited to color transitions and focus/hover affordances; it
must never delay the user or become the attraction.

## 2. Create flow

1. User pastes or types code.
2. Optional title and optional link ending.
3. `Create share link` submits (or `Ctrl/Cmd + Enter` in the textarea).
4. The button changes to `Creating…` and is disabled.
5. On success, the token is saved locally and the app navigates to
   `/<slug-or-id>`.
6. On failure, an `accent-soft` strip appears with a plain-language message; the
   button re-enables.

Client-side checks run before the request:

- empty content → "Paste some code before creating a link."
- over 500,000 chars → "This paste is too large to share."
- invalid custom ending → the specific `slugProblem` message.

The client never sends a language or expiry field; the server ignores them if
present.

## 3. Link ending input

- Normalizes while typing: lowercase, spaces/invalid runs → `-`, collapses
  repeated dashes, caps at 40 chars.
- Keeps a trailing dash so the user can continue typing; final validation trims
  it.
- Blank is valid and means "use a random id".
- Valid: 3–40 chars, lowercase letters/numbers/dashes, starts and ends with a
  letter or number.
- Server is authoritative: invalid → 400, taken → 409 ("That link ending is
  already taken. Try another one."). Both are shown inline.

## 4. Paste page actions

| Action | Feedback |
|---|---|
| Copy link | Label becomes `Link copied!` for 1.6s; uses `navigator.clipboard` |
| Copy code | Label becomes `Copied!` for 1.6s |
| Download | Browser download; `.txt`, sanitized filename |
| Raw | Opens `/<segment>/raw` in a new tab |
| Back link | Client navigation to `/` |

Clipboard failures fail silently in the UI (no modal). Do not block the page.

## 5. Edit link (owner only)

1. Owner bar is visible only when `localStorage` has `codeshare:token:<id>`.
2. `Edit link` reveals an inline form with the current ending pre-filled.
3. `Cancel` closes without changes; the current link label stays.
4. `Save`:
   - normalizes and validates locally,
   - sends `PATCH /api/pastes/<internal id>` with the token,
   - updates the label to the new `/<ending>`,
   - replaces the URL and refreshes server data,
   - closes the form.
5. Saving a new ending makes the old one stop resolving immediately. The
   internal id always resolves too (`/<id>`), because it is immutable, but the
   canonical share link is the slug.
6. Submitting an empty value removes the custom ending and returns to
   `/<id>`.
7. Errors (400/403/409) stay in the form; the user can correct the ending.

## 6. Delete

1. `Delete paste` asks for native confirmation.
2. `DELETE /api/pastes/<internal id>` with `x-delete-token`.
3. Success or 404: remove the local token, navigate to `/`, refresh.
4. Other errors: keep the button enabled and show a native alert.

## 7. Expiry

- Every paste expires 1 hour after creation (`PASTE_TTL_MS`).
- Expired rows are deleted when read (`getPaste`).
- The paste metadata shows `expires <local time>` in orange.
- The editor footer always states `Expires in 1 hour`.
- There is no countdown timer, no expiry picker, and no "never expires" option.

## 8. Motion

- Color/background transitions: `duration-200` on buttons and links.
- Header uses a translucent blur; no scroll animation.
- `scroll-behavior: smooth` on `html`.
- `prefers-reduced-motion: reduce` disables smooth scrolling and forces
  animation/transition durations to ~0.
- Do not add entry animations, parallax, skeleton shimmer beyond the existing
  pulse, or animated gradients.

## 9. Focus and keyboard

- Tab order follows reading order.
- `Ctrl/Cmd + Enter` creates the paste from the editor.
- The code panel is focusable so it can be scrolled with arrow keys.
- Escape is not globally bound. Native confirm/alert handle their own keyboard
  behavior.
- Focus rings: 3px orange, offset 3px; inset 2px on the editor textarea and code
  panel so they are never clipped.
