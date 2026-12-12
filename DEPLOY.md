# Publish TickerOwl (free, secret-safe)

This build: 20 curated Solana stock/ETF tokens (16 stocks, 4 ETFs,
including very-thin SLVx), CoinGecko Top 100 (first 50, then Load more)
with internal coin pages, six main pages
(Today/Market/Ask Owl/News/Watch/Learn) plus token, coin, daily
ECB/Frankfurter FX/XAU/XAG and list pages,
12 UI languages, and a first-visit beginner guide. It is not
live-verified until step 4 below passes on the deployed build; local runs
and unit tests are not live proof. The live Netlify address and GitHub
repo still carry the earlier working-name slug until the owner renames
them; do not claim a new URL before that is done.

## Safe path: GitHub + Netlify Free

1. Use the public GitHub repo `zeroxfive05/bell-weather`, with this `app/`
   folder as the repo root. `.gitignore` excludes `.env`, `node_modules/`,
   `dist/`, and `.netlify/`; before pushing, confirm `.env` is not listed
   by `git status`, confirm `.env.example` still has an empty key, and
   scan the files being uploaded for secrets. Unit-test mocks stay in
   `test/`; no mock data or local screenshot is ever presented as live.
2. In Netlify, import the GitHub repo on the Free plan. `netlify.toml`
   supplies everything else: Node 22, it runs `npm test`, builds `dist/`
   from `public/` plus the shared secret-free `lib.mjs`, and deploys
   `netlify/functions/api.mjs`, whose config routes `/api/*` to it.
   Do not add a card or choose a paid plan.
3. In Netlify's environment-variable UI, set `COINGECKO_API_KEY` as a
   server-side variable (never a client/public one). Netlify Free does not
   allow narrowing the variable scope to Functions only; the value is
   still read only by the Function and never reaches the client bundle.
   Paste the value only into that dashboard field. It must never enter
   `netlify.toml`, Git, the browser bundle, screenshots, logs, or chat.
4. Deploy, then check the live URL without logging in, on this exact
   build: `/api/health` should say `{"ok":true,"mode":"analyst"}`,
   `/lib.mjs` should load, and the home page should show TickerOwl, the
   beginner guide on a first visit, 20 tokens (or an honest
   readable/total count), and the Pool gap map. Then verify, with real
   data: the six newest tokens (SPCXx, GMEx, HOODx, MCDx, AVGOx, PLTRx)
   and SLVx's very-thin badge, Top 100 Load more, an internal Bitcoin
   page (community votes, OHLC 30m/1h/4h/12h/1d/4d with no candle volume,
   spot venues), token candles 1m–1d, SEC filings, the Jupiter US$100
   read-only quote, the FX strip opening EUR/USD, USD/IDR and XAU daily
   reference pages (90D/1Y/5Y, analysis from daily values, no candles,
   PAXG shortcut from XAU), a wallet with a Scaled UI multiplier above 1
   (scaled balance shown, value from raw tokens), news labels, Fear &
   Greed speedometer, Ask Owl,
   CoinGecko attribution in the footer, all 12 languages at least
   switching cleanly, and phone layout. A cold first load may be slow or
   return labelled degraded sections; check again warm before calling a
   surface broken, and do not call it live until this passes.
5. Capture the required 2–4 screenshots/GIF from the deployed app with
   real data and insert them in `README.md` (never mock or local shots
   presented as live), record the ≤3-minute demo from the live URL
   (English default), then submit on Superteam before
   **2026-12-15 23:59 UTC** with: live link, public repo, demo video,
   README (setup, "How CoinGecko API is used", "How Solana is used",
   screenshots, attribution), and `.env.example`. One track only:
   Consumer Apps with CoinGecko Data.

## Known trade-offs

- Caches live in a warm Function instance (assets/Top 100 2 minutes,
  references/depth and news 30 minutes, currencies and overview
  15 minutes, daily FX/metals 6 hours, charts/candles/coin panels per
  range), so a cold instance
  fetches upstream data again, bounded and coalesced with a soft budget
  for optional sections. There is no always-on server to keep it warm on
  the Free plan, and a rate-limited upstream can mean labelled last-good
  data or missing optional sections.
- If the Analyst key is absent or revoked, the app falls back to keyless
  public GeckoTerminal mode and labels itself as such: Solana pools, the
  light and the keyless ECB/Frankfurter daily FX detail (direct link)
  stay, while references, venues, charts and candles, Top 100
  and coin pages, overview, news, activity and display currencies are
  off. Keyless requests are deliberately paced, so that fallback is
  slower.
- Analyst access ends 2026-12-31, after judging; the public fallback keeps
  the link alive afterwards, in that narrower mode.
- `render.yaml` remains only as an alternative Node-host configuration;
  Netlify is the prepared free deployment path.

## Local preview

Requires Node 20.12+. No dependencies.

```bash
cp .env.example .env   # optional; add COINGECKO_API_KEY for Analyst mode
npm test && npm start  # http://localhost:4173, loads gitignored .env
```

`server.mjs` and the Netlify Function share `api-core.mjs`, so local and
hosted API behaviour cannot drift apart.
