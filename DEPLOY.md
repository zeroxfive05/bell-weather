# Deploy TickerOwl

TickerOwl checks Solana stock and ETF tokens before you buy: a 20-token curated
core plus a lazy, screened catalog of 70 (90 tokens in all), one plain verdict with seven open checks, an
amount simulator with a read-only Jupiter route check, a local watchlist, a
read-only public-address wallet check (20 core tokens), Owl Assistant, a US
market agenda, and Learn. Twelve UI languages. There is no generic crypto
market, account, wallet connection, or trading; legacy API routes for removed
surfaces return 404 in production.

The live app is https://tickerowl.netlify.app/, **Powered by Netlify**, REST
only: the static UI plus one server-side Function. `server.mjs` runs the same
REST API locally and is not a second public host.

## GitHub + Netlify

1. The repository root is this folder. `.gitignore` excludes `.env`,
   `node_modules/`, `dist/`, and `.netlify/`. Before pushing, confirm `.env`
   is not listed by `git status`, confirm `.env.example` still has empty
   secrets, and scan the files being uploaded for secrets.
2. In Netlify, import the GitHub repo. `netlify.toml` pins Node 22, runs
   `npm test`, builds `dist/` from `public/` plus the shared secret-free
   `lib.mjs`, removes junk and `.env*` files from the publish directory, and
   deploys `netlify/functions/api.mjs`, whose config routes `/api/*` to it.
   Response headers are defined in `netlify.toml` and duplicated in
   `public/_headers`; keep the two in step.
3. In Netlify's environment-variable UI, set `COINGECKO_API_KEY` and, for Owl
   Assistant, `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_AI_TOKEN` (and optionally
   `CLOUDFLARE_AI_MODEL`) as server-side variables, never client/public ones.
   Values belong only in those dashboard fields — never in `netlify.toml`,
   Git, the browser bundle, screenshots, or logs.
4. Bump the `?v=` asset version in `public/index.html` whenever
   `public/app.js` or `public/styles.css` changes. Those two files and the
   favicon are cached immutable for a year; fonts, flags and currency icons
   for 30 days, logos for 7 days, and HTML and `/lib.mjs` revalidate.
5. After a deploy, check the live URL without logging in: asset version,
   `/api/health`, Today and the starter guide, Market and catalog, one token
   detail (five or six tabs — History only when the chart has at least two points, shown directly when present, FAQ accordion), the simulator
   and one read-only Jupiter route check, Watch, Wallet, Owl Assistant,
   agenda, Learn, footer attribution, no theme button in the footer, neutral example labels, saved/last-good stale labels, asset identity, and the host badge on a phone. Related
   headlines may honestly be empty for a token. A cold first load may be slow
   or return labelled degraded sections; check again warm before calling a
   surface broken.

## Known trade-offs

- Caches and rate limits live in a warm Function instance, so a cold instance
  fetches upstream data again, bounded and coalesced. Rate limits are per warm
  instance, not a global quota, and a rate-limited upstream can mean labelled
  last-good data or missing optional sections.
- Owl Assistant explains a server-side snapshot loaded by the API itself. If
  the model does not answer, the labelled deterministic answer carries the page.
- Without a CoinGecko key the app runs a labelled, narrower public mode; the
  full product needs an Analyst key. A present but invalid key is not the same
  as no key and can fail the keyed surfaces.
- Netlify is the only prepared deployment path. There is no always-on host
  configuration in this tree.
