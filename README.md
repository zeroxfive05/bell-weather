# Bell Weather — a 30-second traffic light before you swap a tokenized stock

A consumer traffic light, not an analytics dashboard: one light — calm, choppy, or wait — before any swap of a tokenized stock or ETF on Solana, with the seven open checks behind it for anyone who wants them.
The name is the idea: stock tokens keep trading after the closing bell, so
Bell Weather reports the conditions as they are right now — calm, a little
choppy, or better to wait. It is a conditions check, not a forecast. The
interface is in **English by default**, with Bahasa Indonesia,
Español, Português and Tiếng Việt available from the language selector.
Every screen — verdicts, reasons, errors, disclaimer and attribution — is
translated, not just the headline. Built during the Superteam × CoinGecko **Long
Tail** hackathon (Consumer Apps), December 2026.

**Live app: https://bell-weather.netlify.app/** · Public repo: https://github.com/zeroxfive05/bell-weather

Stock tokens keep trading while the US market sleeps. Bell Weather turns that hidden
risk into one answer a non-crypto person can use in 30 seconds: **calm right
now, a little choppy, or better to wait** — plus the reasons: how far the main Solana
pool is from its reference price, how deep its liquidity is, whether Solana
pools agree with each other, and whether the home market is open.

Screenshots below are the earlier live eight-asset version (real data at
capture time), kept until final screenshots are retaken from the deployed
14-asset app — mocked test screenshots are never presented as live.

![Bell Weather home, English](screenshots/home-en.png)

![Bell Weather on a phone: the light, score and cheapest pool above the fold](screenshots/mobile-en.png)

![Bell Weather in Bahasa Indonesia](screenshots/home-id.png)

## Why open it again tomorrow?

The top of the app is a daily ritual, not a static dashboard:

- **Today’s session briefing** — whether the regular US session is open,
  New York time, the next scheduled open/close, and market breadth across
  all 14 tokens (how many are calm, choppy, or better to wait).
- **Since your last check** — the browser locally saves each asset’s
  verdict, score and main-pool USD price. A comparison is shown only after
  at least four hours, so auto-refresh cannot manufacture a daily change;
  then the fresh reading becomes the next baseline. It follows the
  watchlist, or TSLA/NVDA/SPY when the watchlist is empty. Nothing is sent
  to a server.
- **Pinned until Calm** — pin an asset and it stays in the briefing with its
  current light and score until it turns Calm. This is explicitly a local
  reminder, not a push notification.

- **Read-only wallet check** — paste a public Solana address (no connect,
  no signature, never stored or cached). The server reads SPL and
  Token-2022 token accounts from Solana's public RPC, keeps only the 14
  curated mints, marks them held in the market table, and shows paper value
  versus a rough constant-product exit from the main pool alone, before
  fees — explicitly not a quote, since routers may split routes. Results
  can be shared as one plain-text line plus the asset link.

## Run it

Requires Node 20+. No dependencies.

```bash
cp .env.example .env   # optional; add COINGECKO_API_KEY for Analyst mode
npm test
npm start              # http://localhost:4173
```

Without a key the server uses the public GeckoTerminal API and the UI labels
itself **public data mode**. With a key it uses CoinGecko Analyst endpoints.
The key is read only by `server.mjs` from the environment; it is never sent to
the browser or committed.

Locally the server loads a gitignored `.env` beside `server.mjs`; on a host,
set `COINGECKO_API_KEY` in the host's environment settings instead. An
existing environment value always wins.

## How CoinGecko API is used

CoinGecko data is the product, not decoration:

| Endpoint | Plan (per CoinGecko docs / Long Tail Builder Kit) | Use in Bell Weather |
|---|---|---|
| `GET /rwas/markets?asset_type=stock\|etf` | All plans incl. Demo | Aggregated tokenized reference price, 24h range/volume/market cap and 7-day sparkline for the 14 curated symbols |
| `GET /rwas/{id}/tickers` | Basic and above (Analyst included) | "Solana vs. everywhere else": median price across live venues/chains after removing CoinGecko-flagged anomalies, stale rows and broken pairs |
| `GET /rwas/{id}/market_chart?days=1\|7\|30\|90\|365\|max` | Basic and above (Analyst included) | 30m/1H/6H/24H/7D/30D/90D/1Y/All aggregated token chart (the sub-day ranges are timestamp slices of the same 5-minutely 1-day response, refused when too few real points exist; `tokenized_total_volumes` is rolling 24h volume, so it appears only in the tooltip, never as per-interval bars), fetched lazily one asset/range at a time and cached (5m–6h); shorter real histories are labelled with their start date, never stretched |
| `GET /exchange_rates` + `GET /simple/price` | Analyst | Every display-currency row plus SOL/USDC, cached 15 minutes; the same rows supply a small indicative FX context row (XAU/USD, EUR/USD, GBP/USD, USD/JPY, AUD/USD, USD/CHF, USD/CAD, NZD/USD, USD/IDR), labelled not a broker feed, with no forex chart or detail. All scoring stays USD; conversion is display-only and falls back to USD without a rate |
| `GET /onchain/networks/solana/tokens/{address}/pools?include=dex` | All | Solana pools per mint: price, reserves, 24h volume/change, DEX names. The UI shows up to the 8 deepest base-token pools with at least $1k reserve, and states how many are shown, how many clear $1k, and how many base-token pools the API returned for the mint |
| `GET /coins/markets?order=market_cap_desc&per_page=50&sparkline=true&price_change_percentage=1h,24h,7d` | Analyst | One two-minute-cached call for market context only: the Market tab's separate Top crypto segment (CoinGecko's own top 50, price/1h/24h/7d/market cap/7-day sparkline, rows link out to CoinGecko, no verdict or fake detail) and the Today strip (first 10 non-stablecoins with a real 24h) |
| `GET /onchain/networks/solana/pools/{pool}/trades` + `GET /onchain/networks/solana/tokens/{address}/info` | Analyst | Lazy pool activity per stock/ETF token: last main-pool swap, swaps in 24h, holder count, five-minute cache; context, not a signal |
| `GET /news` | Analyst | Original CoinGecko headlines, Solana/RWA first (below) |
| Public fallback: `GET https://api.geckoterminal.com/api/v2/networks/solana/tokens/{mint}/pools` | Keyless, rate-limited | Same onchain pool fields before an Analyst key exists |

**Honesty constraint found in the docs:** CoinGecko states
`tokenized_market_data` is the aggregated onchain tokenized market, *not* the
underlying asset's spot market. Bell Weather therefore never claims a live
underlying-stock price. It compares the main Solana pool with (a) the
CoinGecko aggregated tokenized price in Analyst mode, or (b) a
liquidity-weighted Solana pool average in public mode, and labels which one
is on screen.

Scores and labels are computed by Bell Weather from transparent rules in `lib.mjs`
(price distance, liquidity depth, cross-pool spread, regular US market
hours). They are not CoinGecko fields and not investment advice. The venue
median and 30-day range position are likewise Bell Weather calculations over
CoinGecko rows, with the filtering rules in `lib.mjs` and unit tests.

Verified live with the hackathon Analyst key on 2026-12-12 for the first
eight assets: each returned an aggregated reference, Solana pools, 57–88
live venues, and a 30-day chart, with no upstream errors. The five assets
added later that day were checked against real public Solana pools and their
on-chain issuer metadata, and the whole 14-asset UI is covered by unit tests
plus a local Chromium run against mocked responses; their Analyst responses
and the new chart ranges/currencies still need the post-deploy live check, so
this README does not claim them as live-verified yet. Pool data is cached two
minutes; tickers thirty minutes; charts five minutes to six hours by range.

**Data by CoinGecko API.** Solana onchain pool data via GeckoTerminal.

## How Solana is used

Every number in the verdict comes from Solana onchain DEX pools for 14
real xStocks token mints (TSLAx, AAPLx, NVDAx, GOOGLx, AMZNx, MSTRx, SPYx,
QQQx, MSFTx, METAx, CRCLx, COINx, SLVx, GLDx — US stocks/ETFs only, so the New York
session check stays truthful),
filtered so the asset is the pool's base token. The app shows the mint
address, main pool, competing pools and DEXes, reserves and 24h volume. No
wallet, transaction, or spend is required to use it.

## Architecture

- `lib.mjs` — framework-free assets, market-hours and verdict logic, reusable
  by another client.
- `api-core.mjs` — zero-dependency server-side API shared by the local
  server and the Netlify Function; caches upstream data for two minutes,
  coalesces concurrent refreshes, paces keyless requests, stops a refresh
  on HTTP 429 with a cooldown, labels any in-memory last-good data as stale,
  and keeps the API key server-side.
- `server.mjs` — local Node server for the static UI plus that API.
- `netlify/functions/api.mjs` — hosted `/api/*` Function; it reads
  `COINGECKO_API_KEY` only from the host environment.
- `public/` — consumer UI in English by default, with a five-language selector (English, Bahasa Indonesia, Español, Português, Tiếng Việt): daily check, explicit watchlist tab in local
  storage, the seven score points shown one by one with pass/fail, lowest
  pool price and cheapest-to-dearest gap in dollars per token, an
  after-hours gap versus the reference, a NYSE open/close countdown from the
  scheduled calendar, purchase-size pressure estimate with $100/$500/$1,000/$5,000/
  $25,000/$100,000 presets, a logarithmic $10–$100,000 quick slider and an uncapped custom
  dollar amount (amounts outside the slider stay exact and are labelled;
  oversized orders warn that the pool cannot fill them near the shown price;
  labelled rough, not a quote), clickable pool rows linking to the official
  GeckoTerminal pool page,
  searchable, filterable (all/stocks/ETFs/watchlist), sortable market table with 7-day CoinGecko sparklines, a price header and stats rail, flag-and-full-name language and currency menus, shareable asset links (`?asset=&lang=&currency=`), a two-way currency ↔ token estimate, and interactive 30m/1H/6H/24H/7D/30D/90D/1Y/All charts with hairline price grid, direction-coloured gradient, last-price line, expand toggle, crosshair tooltip (price, change in range, rolling 24h volume)
  and keyboard scrubbing, a labelled low–today–high range for the active timeframe, a
  labelled pool rows, copy-token-address with visible feedback, skeleton /
  error / stale states, and refresh that keeps your asset and scroll position,
  prominent data age, a traffic-light summary above the fold on phones, the
  four prices in order (main, reference, middle price elsewhere, cheapest
  pool), New York event times always labelled ET, and a Jupiter deep link
  beside the pool conclusion that preselects the token
  (`jup.ag/swap?sell=<USDC mint>&buy=<mint>`) — Jupiter may route through a
  different pool, and Bell Weather itself shows no quote and executes
  nothing. On phones (≤768px) it is a true single column: list rows, no carousel,
  nothing below 14px. "Data powered by CoinGecko" (official CoinGecko API logo
  asset, self-hosted unmodified and linked) and "On-chain data powered by GeckoTerminal"
  plus a GitHub link are permanent in the column footer, per CoinGecko's
  attribution guide. A Learn tab explains the seven open rules, data
  sources, limits and local-only privacy; each asset page answers four
  questions from its own live reading (closed-market trading, liquidity,
  token versus share, data source) and links the other thirteen tokens.

Token logos in `public/logos/` are unmodified official images cached locally
so a slow image CDN cannot leave blanks in the demo; initials remain the
fallback. The first eight are the images returned by the CoinGecko API. The
five added assets (MSFTx, METAx, CRCLx, COINx, GLDx) use the PNG named in each
mint's own on-chain Token-2022 metadata, hosted by the issuer at
`xstocks-metadata.backed.fi` (mint → metadata JSON → `image`, checked
2026-12-12; nothing was redrawn).

## Limits

- Regular New York hours plus scheduled NYSE holidays and 13:00 early closes
  for 2026–2028; unscheduled halts/closures and later years are not covered.
- Curated 14 US stock/ETF tokens. This is a monitor, so SLVx is included
  with a very-thin-pool badge and its real ~$3k main pool shown, not hidden;
  empty pools (IWMx/VOOx) and incoherent data (TQQQx pools around twice the
  reference) stay out, and VTIx (one ~$1.5k pool, one $25 swap, no second
  pool to disagree with) was left out on the 2026-12-12 evidence.
- A stock token is not an ordinary share; issuer, rights and regional rules
  may differ. Bell Weather does not sell anything, and it describes current
  conditions only — it never predicts where a price will go.

Sources: Long Tail Builder Kit (https://faint-thicket-5vqq.here.now/KIT.md),
CoinGecko RWA docs (https://docs.coingecko.com/reference/rwas-markets),
CoinGecko changelog (https://docs.coingecko.com/changelog?page=3).

## Deployment

`netlify.toml` defines the Netlify Free deployment: tests first, the static
UI plus shared `lib.mjs` in `dist/`, and one server-side Function behind
`/api/*`. `COINGECKO_API_KEY` is entered only in Netlify's environment-variable
UI and is never stored in Git or sent to the browser. (Netlify Free does not
allow narrowing the variable scope to Functions only; the value is still a
server-side secret and never reaches the client bundle.)
The API cache lives in a warm Function instance, so a cold instance fetches
upstream data again. It is live at https://bell-weather.netlify.app/ (Netlify
Free, no card); the Jupiter deep link was clicked in a real browser on
2026-12-12 and landed with USDC → TSLAx preselected. The demo video is the
remaining submission step.
`render.yaml` remains only as an alternative Node-host configuration.


## Two chart modes

**Area (default)** is the CoinGecko combined tokenized price
(`/rwas/{id}/market_chart`): 30m/1H/6H are timestamp slices of the same
5-minutely one-day response, plus 24H/7D/30D/90D/1Y/All. Its
`tokenized_total_volumes` is a rolling 24-hour figure per timestamp (the
endpoint is documented as "price, market cap and 24hrs volume"), so it is
shown only as a labelled tooltip number, never as per-interval bars.

**Candles** are real CoinGecko onchain OHLCV
(`/onchain/networks/solana/tokens/{address}/ohlcv/{timeframe}`, Analyst,
server-side only) from the token's most liquid pool — one Solana pool, not
the combined price, and the UI says it may differ from the main pool we
score. Intervals 1m/5m/15m/1H/4H/12H/1D (minute 1/5/15, hour 1/4/12, day 1,
limit ≤ 1000), per-interval volume bars, OHLC + volume + change in the
header OHLCV readout (never a tooltip over the candles), hairline grid, last price, high/low, toggleable MA7/MA25
when enough candles exist, expand, touch and keyboard scrubbing, per-interval
server cache. Intervals without swaps are skipped upstream and stay skipped;
fewer than eight real candles is an honest error, never filled in. No drawing
tools, no invented indicators.


## Currencies, news, agenda, type

- **Every CoinGecko currency**: the single cached `/exchange_rates` call
  already returns all fiat, crypto and commodity rows; the server keeps
  them all with CoinGecko's name/type/unit metadata (SOL/USDC from
  `/simple/price`), no per-currency calls. Searchable picker: Suggested,
  Fiat, Crypto, Commodities. Internal math stays USD; tiny BTC/XAU values
  keep significant digits and SATS/VND/IDR stay whole.
- **News** (Today): CoinGecko `/news` original headlines in the UI language
  (en/id/es/pt/vi), Solana-tagged and tokenized-stock/RWA headlines first,
  then latest crypto, 30-minute cache, https-only links, CoinGecko-hosted
  images only. No sentiment, summary or prediction. CoinGecko has no
  economic calendar, so none is scraped.
- **Market agenda** (Today): official dates only — FOMC decisions
  (federalreserve.gov, tentative until confirmed, through 2028-01-26; the
  October 2027 strategy meeting is not a decision), BLS CPI and Employment
  Situation (bls.gov, 08:30 ET, through December 2027), NYSE holidays and
  early closes from the code table. ET plus the reader's local time and a
  countdown; no forecast/actual/previous numbers.
- **Inter** variable font self-hosted (Google Fonts v21 latin + vietnamese
  subsets, OFL 1.1 in `public/fonts/OFL.txt`), tabular numbers.


## Context is separate from the verdict

Stock and ETF tokens are the default Market view and the only assets with a
Bell Weather light or detail page. Crypto is context: a separate Top crypto
segment with CoinGecko's top 50 and a Today strip with the first 10
non-stablecoins, both from the same two-minute-cached `/coins/markets` call,
labelled with CoinGecko's update time rather than pretending to tick every
second. A crypto row opens the official CoinGecko coin page. The FX row is
indicative CoinGecko conversion math (XAU is the reciprocal of the
"Gold - Troy Ounce" exchange-rates row), explicitly not a broker or trading
feed. Since-the-last-close drift uses the real CoinGecko history point nearest
the scheduled NYSE close and labels that timestamp; if no point is close
enough, nothing is shown. An agenda event inside 48 hours also gets one line
on Today.

## Market overview, data answers, token detail

- **Market overview** (Today and the crypto segment, hideable): CoinGecko
  Analyst `/global` + `/global/market_cap_chart?days=30`, 15-minute cache —
  total market cap + 24h, 24h volume, BTC/ETH dominance, an interactive
  30-day market-cap line with volume bars (pointer/keyboard readout, no
  misleading second axis), and the CoinGecko update time. The three summary
  bullets are deterministic from data already on the page (token breadth,
  global numbers, next official agenda item with its source); a missing
  input removes its bullet. No copied CoinGecko text, no invented causes.
  If the chart call fails or is rate-limited, the stats stay and the chart
  is omitted; the verdict never depends on it.
- **Bell data answers**: five fixed questions answered directly from the
  current reading. Deliberately not AI: the anonymous OVHcloud AI Endpoints
  candidate was audited and probed on 2026-12-12 and returned 429 with an
  annual limit of 1 request on the shared egress IP, so no dead AI feature
  or free-text box is shipped. No prediction, signal or advice.
- **Token detail**: sticky Summary/Info/Pools/News/Similar/History anchors,
  price + 24h + BTC/SOL equivalents from the real cached rates, a
  descriptive "what changed in the reading" card (light, gap, liquidity,
  pool activity, and a CoinGecko headline only when the coin id or title
  really matches — never a claimed cause), token info (issuer, type,
  network, holders, mint, sources), similar tokens of the same type, and a
  recent-history table from the 30-day CoinGecko history already fetched
  (last real point per UTC day; volume labelled rolling 24h).
- **Local portfolio**: the read-only public-address check adds an allocation
  donut by paper value when holdings exist. No buy price, so no P&L; hiding
  balances hides the donut too.
- Brand mark is Bell Weather's own green squircle bell (vector header,
  favicon, PWA 192/512/maskable), checked at 16/32/36/64/128/192 px.
  Layout patterns were studied across 12 top-tier platforms; identity,
  copy, order and the bell verdict are Bell Weather's own.

## Redesign, themes, analysis, official complements (2026-12-12)

The interface is a dense daily market platform in light, dark, or system
theme (persistent, no wrong-theme flash): global strip, header search across
the curated tokens and the CoinGecko top 50, highlights, and the verdict
first. CoinGecko additions, all cached and labelled context only:
`/search/trending`, `/coins/top_gainers_losers` (top 300, 24h),
`/global/fear_and_greed_chart`, a BTC/SOL perpetuals context line from
`/derivatives` (largest open interest, venue named, never a signal), and
token `holders_chart` snapshots. Bell Weather's own surfaces stay central:
the 7-check light, a gap map of main pools versus their references, drift
since the last US close, session window, pool split, size-pressure simulator,
pins until Calm, since-last-check, and a read-only wallet exit check.

Optional candle analysis (EMA 12/26, RSI 14, MACD, Bollinger, VWAP,
Fibonacci, a saved horizontal line) is computed in `lib.mjs` from the real
pool OHLCV; sparse intervals disable what they cannot support. Official
complements never replace CoinGecko: a timestamped read-only Jupiter route
quote (no transaction), SEC EDGAR company filings, and Solana public RPC.
