# 12 — Testing and operations

## 1. Commands

```bash
npm install
npm run dev        # http://localhost:3000
npx tsc --noEmit   # type check
npm run lint       # eslint
npm run build      # production build / prerender validation
npm start          # run the production build
```

## 2. Manual test matrix

Use a unique `x-forwarded-for` per test run to avoid the 30/min limiter.

| # | Case | Expected |
|---|---|---|
| 1 | Create without slug/title | `201`, random 8-char id, `expiresAt ≈ now + 1h` |
| 2 | Open `/<id>` | Paste renders, language label, orange expiry |
| 3 | Create with `slug: "my-snippet"` | `201`, `url: "/my-snippet"` |
| 4 | Open `/<slug>` and `/<slug>/raw` | `200`, same content |
| 5 | Create duplicate slug | `409` |
| 6 | Create slug `"ab"` | `400` (too short) |
| 7 | Send `slug: "No Spaces!"` | Sanitized to `no-spaces`; `201` |
| 8 | `PATCH` without token | `401` |
| 9 | `PATCH` with token to a new slug | `200`, new URL works |
| 10 | Open the old slug after edit | 404 card |
| 11 | `PATCH` to an existing slug | `409` |
| 12 | `PATCH` with `slug: ""` | Reverts to `/<id>` |
| 13 | `DELETE` with token | `204`; page/API then 404 |
| 14 | `GET /api/pastes/<id>` after delete | `404` |
| 15 | 31 creates in a minute from one IP | `429` |
| 16 | Content > 500,000 chars | `413` |
| 17 | Send `language: "python"` with JS content | Detects `javascript` |
| 18 | Send `expiresIn: "never"` | Still expires in 1 hour |

Quick API checks with curl:

```bash
curl -s http://localhost:3000/api/pastes \
  -H "content-type: application/json" \
  -H "x-forwarded-for: 10.10.10.10" \
  -d '{"content":"console.log(1)","slug":"demo-snippet"}'

curl -s http://localhost:3000/api/pastes/demo-snippet
curl -s http://localhost:3000/demo-snippet/raw
```

PowerShell note: `curl` aliases `Invoke-WebRequest`; use `curl.exe` for the
commands above, or `Invoke-RestMethod` with a hashtable body.

## 3. Browser checks

For every UI change:

1. Create a paste with and without a custom ending.
2. Confirm the URL uses the slug and the code is highlighted.
3. Copy link/code, download, and open raw.
4. Edit the link ending; confirm the URL, label, and raw href update and the old
   slug stops resolving.
5. Clear the ending; confirm the random-id URL.
6. Delete; confirm navigation home and a 404 on the old links.
7. Check `/does-not-exist` renders the 404 card.
8. Tab through the page: header links, title, textarea, link ending, submit,
   toolbar, edit/delete, owner input. Focus must be visible and not clipped.
9. Confirm no console errors and
   `document.documentElement.scrollWidth === clientWidth`.
10. Check 320px, 360px, 390px, ~768px, and desktop.

## 4. Restart rules

Restart `next dev` after:

- changing the SQLite schema (`db.ts`) — the global connection is cached and the
  migration only runs when the database is opened;
- changing the Shiki theme or language list — the highlighter promise is cached;
- seeing `no such column: slug` — a stale connection from before the migration;
- seeing `Theme 'github-light' not found` — a stale highlighter from the old
  theme.

Do not run two `next dev` processes on port 3000.

## 5. Data reset

Delete `.data/` (or `.data/pastes.db*`) while the server is stopped to start with
an empty database. The folder is recreated on the next request.

## 6. Deployment notes

- The app expects a persistent filesystem for `.data/pastes.db` (WAL mode).
- On a serverless host with an ephemeral disk, replace `src/lib/db.ts` with a
  hosted database. Keep the exported function signatures
  (`getPaste`, `insertPaste`, `updatePasteSlug`, `deletePaste`,
  `publicPathTaken`) so the routes stay unchanged.
- Rate limiting is in-memory per instance. Use a shared store for multi-instance
  deployments.
- Expired rows are cleaned on read, not by a scheduled job.

## 7. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `500 no such column: slug` | Cached DB connection before migration | Restart dev server |
| `Theme 'github-light' not found` | Cached Shiki highlighter | Restart dev server |
| `usePathname()` prerender error | Shared client hook outside Suspense | Remove it or wrap the component |
| `Date.now()` prerender error | Time read during prerender | Move it into the route handler |
| `429 Too many pastes` | Rate limit for the test IP | Use a different `x-forwarded-for` |
| Hydration warning about `cz-shortcut-listen` | Browser extension mutates `<body>` | Ignore; not app code |
| Build passes, dev stale | Global caches/HMR | Restart the dev server |
