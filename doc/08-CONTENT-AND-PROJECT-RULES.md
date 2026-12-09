# 08 — Content and product rules

## 1. Product positioning

CodeShare is an **anonymous, read-only code pastebin**. It exists to move a
snippet from one person to another with as little friction as possible.

It is not a portfolio, a social network, a snippet manager, or a collaborative
editor. Copy should describe the tool, not sell an identity.

## 2. Voice and tone

Use:

- short, direct sentences,
- sentence case for headings and buttons,
- plain English,
- specific statements about what happens ("Every link expires in 1 hour."),
- calm confidence.

Avoid:

- marketing superlatives ("blazing fast", "world-class"),
- promises about privacy beyond what the code does,
- jargon the interface does not need,
- exclamation marks outside success feedback,
- fake metrics, testimonials, or project claims.

## 3. Copy inventory

| Location | Text |
|---|---|
| Document title | `CodeShare — paste code, share a link` |
| Brand | `</> CodeShare` |
| Header links | `Home`, `New paste` |
| Footer | `CodeShare — paste code, share a link.` / `ANONYMOUS · READ-ONLY LINKS` |
| Home eyebrow | `Paste · Share · Read` |
| Home H1 | `Create a paste` |
| Home intro | `Drop in your code and get a short link anyone can open — syntax highlighted, read-only, and no account needed.` |
| Title placeholder | `Untitled paste` |
| Editor placeholder | `// Paste your code here...` + `// Tip: press Ctrl/Cmd + Enter to create a link` |
| Link ending label | `Link ending` |
| Link ending helper | `Optional — blank uses a random link` |
| Editor footer | `<n> chars · <n> lines · Expires in 1 hour` |
| Primary CTA | `Create share link` |
| Creating state | `Creating…` |
| Paste back link | `← Create a new paste` |
| Untitled paste heading | `Untitled paste` |
| Toolbar | `Copy link`, `Copy code`, `Download`, `Raw` |
| Copy feedback | `Link copied!`, `Copied!` |
| Owner note | `You created this paste on this device.` |
| Owner actions | `Edit link`, `Delete paste`, `Save`, `Cancel` |
| Owner helper | `Leave it empty to go back to a random link. The old link stops working once you save.` |
| Delete confirm | `Delete this paste permanently?` |
| 404 eyebrow | `404` |
| 404 heading | `This paste doesn't exist or has expired.` |
| 404 guidance | `Double-check the link, or create a fresh paste.` |
| 404 CTA | `Create a paste` |

## 4. Product rules

1. **Anonymous.** No account, email, or identity is collected. The delete token
   lives only in the browser's `localStorage`.
2. **Read-only links.** Visitors can copy/download/raw but cannot change content.
3. **Auto-detect only.** `detectLanguage(content)` runs server-side. A
   client-supplied `language` is ignored.
4. **Exactly 1 hour.** `PASTE_TTL_MS = 60 * 60 * 1000`. There is no expiry input.
5. **Limits.** 500,000 characters per paste; title trimmed to 120 characters.
6. **Rate limit.** 30 creates per minute per IP (in-memory, per instance).
7. **Custom endings.** Optional; 3–40 chars; `[a-z0-9-]`; start/end alphanumeric;
   unique across ids and slugs.
8. **Immutable id.** The random 8-character id never changes. A slug is an
   additional public alias and can be edited or removed.
9. **Token scope.** Tokens are keyed by the internal id, so editing a slug does
   not invalidate the owner's delete/edit ability.
10. **No code execution.** Paste content is stored and rendered as text.
    Highlighting is HTML generation from Shiki, not `eval`.

## 5. Error copy

| Status | Message |
|---|---|
| 400 empty | `The paste is empty.` |
| 400 invalid JSON | `Invalid JSON body.` |
| 400 slug | specific rule message from `slugProblem` |
| 401 | `Missing delete token.` |
| 403 | `Invalid delete token.` |
| 404 | `Paste not found.` |
| 409 | `That link ending is already taken. Try another one.` |
| 413 | `Paste is too large. The limit is 500,000 characters.` |
| 429 | `Too many pastes. Try again in a minute.` |

## 6. Do / don't

| Do | Don't |
|---|---|
| Say what happens to the link in 1 hour | Offer "never expires" |
| Use "link ending" in UI, "slug" in code | Mix the two terms in user-facing copy |
| Keep CTA labels verbs | Rename the CTA to "Submit" or "Generate" |
| Show exact, short error text inline | Use a generic "Something went wrong" alone |
| Keep the tool anonymous | Add login, profiles, or email capture |
| Describe the actual product | Borrow portfolio or agency copy |
