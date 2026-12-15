# Publish TickerOwl (free, secret-safe)

TickerOwl checks Solana stock and ETF tokens before you buy: a 20-token
curated core plus a lazy, screened catalog, one plain light with seven open
checks, pool gap, an amount simulator with a read-only Jupiter route check,
watchlist, a read-only public-address wallet check (20 core tokens), Owl Assistant,
a US market agenda, and Learn. Twelve UI languages. There is no generic
crypto market, coin page, FX page, general news grid, account, wallet
connection, or trading. Legacy API routes for those old surfaces return 404
in production.

This file does not claim any build is live or final. A build is only proven
after it is deployed once with the owner's approval and checked live.

## Safe path: GitHub + Netlify Free

1. Use the public GitHub repo `zeroxfive05/tickerowl`, with this `app/`
   folder as the repo root. `.gitignore` excludes `.env`, `node_modules/`,
   `dist/`, and `.netlify/`; before pushing, confirm `.env` is not listed
   by `git status`, confirm `.env.example` still has empty secrets, and
   scan the files being uploaded for secrets. Unit-test mocks stay in
   `test/`; no mock data or local screenshot is ever presented as live.
2. In Netlify, import the GitHub repo on the Free plan. `netlify.toml`
   supplies everything else: Node 22, it runs `npm test`, builds `dist/`
   from `public/` plus the shared secret-free `lib.mjs`, and deploys
   `netlify/functions/api.mjs`, whose config routes `/api/*` to it.
   Do not add a card or choose a paid plan. Builds/auto publishing stay off
   except for one deliberate, approved deploy.
3. In Netlify's environment-variable UI, set `COINGECKO_API_KEY` and, for
   Owl Assistant, `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_AI_TOKEN` (and optionally
   `CLOUDFLARE_AI_MODEL`) as server-side variables, never client/public
   ones. Paste values only into those dashboard fields. They must never
   enter `netlify.toml`, Git, the browser bundle, screenshots, logs, or chat.
4. Bump the `?v=` asset version in `public/index.html` whenever
   `public/app.js` or `public/styles.css` changes: versioned assets are
   cached immutable for a year, while HTML and `/lib.mjs` revalidate.
5. After the one approved deploy, check the live URL
   (https://tickerowl.netlify.app/) without logging in, on that exact build:
   asset version in the HTML, `/api/health`, response headers for `/`,
   `/lib.mjs` and the versioned JS/CSS, the real host badge on a phone,
   Today checker and guide, Market and catalog, one token detail with
   related headlines, the simulator and one read-only Jupiter route check,
   wallet filled/empty/malformed, one real Owl Assistant answer (AI-labelled only on a real Cloudflare success), agenda, Learn,
   footer attribution links, and remaining Netlify credits. Turn Builds/auto
   publishing off again. A cold first load may be slow or return labelled
   degraded sections; check again warm before calling a surface broken.
6. Capture the required 2–4 screenshots/GIF from the deployed app with real
   data and insert them in `README.md` (never mock or local shots presented
   as live), record the demo from the live URL, then submit on Superteam
   before the official deadline with: live link, public repo, demo video,
   README, and `.env.example`. One track only: Consumer Apps with CoinGecko
   Data. Do not submit while README video/screenshot slots are empty.

## Known trade-offs

- Caches and rate limits live in a warm Function instance, so a cold
  instance fetches upstream data again, bounded and coalesced. Rate limits
  are per warm instance, not a global quota. There is no always-on server
  to keep it warm on the Free plan, and a rate-limited upstream can mean
  labelled last-good data or missing optional sections.
- Owl Assistant explains a server-side snapshot loaded by the API itself;
  the server bounds and rate-limits it. If the model does not answer, the labelled
  deterministic data answer carries the page.
- If the Analyst key is absent or revoked, the app falls back to a labelled
  narrower public mode. Analyst access ending after judging therefore does
  not kill the link, but the full product needs the key.
- Netlify (static UI + one Function, REST only) is the only prepared
  deployment path. There is no Render/always-on host configuration in
  this tree; do not re-add one during sync. `server.mjs` is the same
  REST API for local runs only, not a second host or data path.
