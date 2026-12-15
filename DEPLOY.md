# Deploy TickerOwl

TickerOwl checks Solana stock and ETF tokens before you buy: a 20-token
curated core plus a lazy, screened catalogue, one plain light with seven
transparent checks, pool gap, an amount simulator with a read-only Jupiter
route check, a watchlist, a read-only public-address wallet check, Owl
Assistant, a US market agenda, and Learn, in twelve interface languages.
There is no generic crypto market, coin page, FX page, general news grid,
account, wallet connection, or trading.

This file does not claim that any particular revision is currently deployed.
A revision is only proven on a host after that exact revision is deployed
and checked there.

## Hosted configuration: Netlify, REST throughout

The hosted configuration in this repository is Netlify only, with no second
host or mirror. The Netlify Function is serverless: `/api/live` answers
`204`, no streaming connection is opened, and every token check is an
on-demand REST reading. Nothing in the hosted configuration is a live or
real-time price feed; the clocks shown in the interface say how old each
reading is, and the README's Limits section governs the freshness claims.

1. Use the directory that contains `netlify.toml` as the Netlify base
   directory. `.gitignore` excludes `.env`, `node_modules/`, `dist/`, and
   `.netlify/`; before pushing, confirm `.env` is not listed by
   `git status`, confirm `.env.example` still contains no secret values,
   and scan the files being uploaded for secrets.
2. Import the repository into Netlify. `netlify.toml` supplies the rest:
   Node 22, `npm test` first, `dist/` rebuilt from `public/` plus the shared
   secret-free `lib.mjs`, and one server-side Function,
   `netlify/functions/api.mjs`, whose own config routes `/api/*` to it.
3. In Netlify's environment-variable UI, set `COINGECKO_API_KEY` and, for
   the optional Owl Assistant model, `CLOUDFLARE_ACCOUNT_ID` and
   `CLOUDFLARE_AI_TOKEN` (plus an optional `CLOUDFLARE_AI_MODEL` override)
   as server-side variables, never client or public ones. Enter values only
   in those dashboard fields. They must never enter `netlify.toml`, Git, the
   browser bundle, screenshots, logs, or chat. `.env.example` lists the
   names only.
4. Bump the `?v=` asset version in `public/index.html` whenever
   `public/app.js` or `public/styles.css` changes: versioned assets are
   cached immutable for a year, while HTML and `/lib.mjs` revalidate.
5. After a deploy, check that exact revision on the host without logging
   in: the asset version in the HTML, `/api/health`, response headers for
   `/`, `/lib.mjs` and the versioned JS/CSS, Today, Market and the
   catalogue, one token detail, the simulator and one read-only Jupiter
   route check, the wallet check, Owl Assistant (a model label only after a
   real model success), the agenda, Learn, and the footer attribution
   links. A cold first load may be slow or return labelled degraded
   sections; check again warm before calling a surface broken.

`npm start` (`server.mjs`) is the local development server. The product and
freshness claims in the README describe the Netlify REST configuration
above, and no local-only behaviour is claimed as a hosted feature.

## Known trade-offs

- Caches and rate limits live in a warm Function instance, so a cold
  instance fetches upstream data again, bounded and coalesced. Rate limits
  are per warm instance, not a global quota. A rate-limited upstream can
  mean labelled last-good data or missing optional sections.
- Owl Assistant explains a server-side snapshot loaded by the API itself;
  the server bounds and rate-limits it. If the optional model is unset or
  does not answer, the labelled deterministic data answer carries the page.
- Without a CoinGecko key the app falls back to a labelled, narrower public
  data mode; the full product needs the key.
- Powered by Coingecko. On-chain data powered by GeckoTerminal.
  Attribution is not endorsement.
