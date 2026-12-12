# TickerOwl — your complete daily market companion, with a 7-check light for Solana stock tokens

For an ordinary person holding or considering Solana stock tokens: check before any transaction, read one plain-language light and its reasons, test the size, then watch or pin it until Calm. The wider market tools are a second layer, not the first answer. TickerOwl executes no trade. A complete daily market companion built around one
thing: a 30-second traffic light — calm, choppy, or wait —
before any swap of a tokenized stock or ETF on Solana, with the seven open
checks behind it. In this build (Analyst mode unless stated otherwise;
the keyless public mode is narrower — see Limits):

- **Stock/ETF tokens**: 20 Solana tokens, Owl Score and 7 checks, Pool gap map,
  drift since the US close, best pool, uncapped size-pressure simulator
  (with the size up to which pressure in that one pool stays light),
  pool ladder, a read-only Jupiter route quote for a fixed US$100 check,
  SEC EDGAR filings.
- **Crypto**: CoinGecko Top 100 (first 50 shown, then Load more), an
  internal coin page for every row (price and performance, 24h range,
  CoinGecko community up/down votes on that detail page only, area and
  real OHLC candle charts, spot venues, converter, same-category coins,
  history with CSV, about, related news) — context only, no invented
  verdict.
- **Charts and analysis**: area/candle, MA, and optional candle indicators
  (EMA, RSI, MACD, Bollinger, Fibonacci, horizontal line and a locally
  saved two-point trendline). Coin candles are 30m/1h/4h/12h/1d/4d from
  CoinGecko OHLC (12h is an exact UTC-bucket aggregation of real hourly
  candles; that endpoint has no per-candle volume, so no candle volume or
  VWAP is invented); Solana pool candles (1m/5m/15m/1h/4h/12h/1d) add
  real OHLCV volume and VWAP. Charts expand and scrub; there is no
  zoom/pan.
- **Market pulse**: trending, gainers/losers, Fear & Greed speedometer,
  global overview and 30-day chart, BTC/SOL perpetuals context plus a
  derivatives list, newly listed coins, indicative FX/XAU rates that open
  an honest daily reference detail (ECB forex, Frankfurter XAU/XAG;
  below), deterministic Ask Owl.
- **News and agenda**: original CoinGecko headlines with metadata labels only (watchlist, Solana, tokenized stocks/RWA, general crypto; CoinGecko /news has no description field, probed 2026-12-12, so no summary, sentiment or prediction is added) plus official
  Fed/BLS/NYSE dates, with an under-48-hour line.
- **Yours, locally**: watchlist for tokens and coins, since-your-last-check,
  pins until Calm, recently viewed, and a read-only Solana wallet exit check.
- **For everyone**: a first-visit beginner guide (pick a stock, read the
  light, open the seven checks; reopenable from Learn), 12 languages,
  every CoinGecko display currency in Analyst mode, light/dark/system
  themes, phone bottom navigation, shareable URLs.
The owl watches every ticker so you do not have to: stock tokens keep
trading after the US market closes, crypto never closes at all, and
TickerOwl reports the conditions as they are right now — calm, a little
choppy, or better to wait. It is a conditions check, not a forecast. The
interface is in **English by default**, with Bahasa Indonesia,
Español, Português, Tiếng Việt, 简体中文, 日本語, 한국어, हिन्दी, Français, Türkçe and ไทย available from the language selector.
The interface strings — verdicts, reasons, errors, disclaimer and
attribution — are translated in all 12, not just the headline; upstream
content follows the source (CoinGecko headlines are requested in the UI
language, a coin description uses CoinGecko's localisation when present
and otherwise English, and SEC filing names stay as filed). Built during
the Superteam × CoinGecko **Long Tail** hackathon, December 2026, for one
track only: Consumer Apps with CoinGecko Data.

**Live app: https://bell-weather.netlify.app/** · Public repo: https://github.com/zeroxfive05/bell-weather

Stock tokens keep trading while the US market sleeps. TickerOwl turns that hidden
risk into one answer a non-crypto person can use in 30 seconds: **calm right
now, a little choppy, or better to wait** — plus the reasons: how far the main Solana
pool is from its reference price, how deep its liquidity is, whether Solana
pools agree with each other, and whether the home market is open.

**Submission blockers until deployment:** the required 2–4 final
screenshots/GIF must be captured from the deployed app with real data and
inserted here, and the ≤3-minute demo video does not exist yet. Mocked or
local test screenshots are never presented as live. The URL and repo above
still carry the earlier working-name slug; this build must be the one
verified at that URL before submission.

## Why open it again tomorrow?

The top of the app is a daily ritual, not a static dashboard:

- **Today’s session briefing** — whether the regular US session is open,
  New York time, the next scheduled open/close, and market breadth across
  the readable tokens in the 20-token catalogue, shown as readable/total
  (for example 19/20 if one reading is unavailable) rather than presenting
  a partial reading as the catalogue size.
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
  Token-2022 token accounts from Solana's public RPC, keeps only the 20
  curated mints, marks them held in the market table, and shows paper value
  versus a rough constant-product exit from the main pool alone, before
  fees — explicitly not a quote, since routers may split routes. xStocks
  carry Token-2022 Scaled UI Amount (probed on chain 2026-12-13: 10 of 20
  mints had an effective multiplier above 1, MCDx 1.026136), so the balance
  shown is the wallet-style scaled balance with its multiplier named, while
  paper value and exit use the raw tokens the pool price is per — valuing
  the scaled balance would overstate those holdings by the multiplier. (Sharing
  is separate: an asset or coin result can be shared as one plain-text
  line plus its link; the wallet address is never part of it.)

## Run it

Requires Node 20.12+ (for `process.loadEnvFile`; the hosted build pins
Node 22 in `netlify.toml`). No dependencies and no install step.

```bash
git clone https://github.com/zeroxfive05/bell-weather.git
cd bell-weather
cp .env.example .env   # optional; add COINGECKO_API_KEY for Analyst mode
npm test
npm start              # http://localhost:4173
```

`.env.example` ships an empty `COINGECKO_API_KEY=` and `PORT=4173`; change
`PORT` if 4173 is taken. Check `GET /api/health` — it answers
`{"ok":true,"mode":"analyst"}` with a key and `"mode":"public"` without.
Without a key the server uses the public GeckoTerminal API, the UI labels
itself **public data mode**, and the CoinGecko-key surfaces are off (see
Limits). With a key it uses CoinGecko Analyst endpoints. The key is read
only server-side (`server.mjs` locally, the Netlify Function when hosted)
from the environment; it is never sent to the browser or committed.

Locally the server loads a gitignored `.env` beside `server.mjs`; on a host,
set `COINGECKO_API_KEY` in the host's environment settings instead. An
existing environment value always wins.

## How CoinGecko API is used

CoinGecko data is the product, not decoration:

| Endpoint | Plan / mode in this build | Use in TickerOwl |
|---|---|---|
| `GET /rwas/markets?asset_type=stock\|etf` | All plans incl. Demo | Aggregated tokenized reference price, 24h range/volume/market cap and 7-day sparkline for the 20 curated symbols |
| `GET /rwas/{id}/tickers` | Basic and above (Analyst included) | "Solana vs. everywhere else": median price across live venues/chains after removing CoinGecko-flagged anomalies, stale rows and broken pairs |
| `GET /rwas/{id}/market_chart?days=1\|7\|30\|90\|365\|max` | Basic and above (Analyst included) | 30m/1H/6H/24H/7D/30D/90D/1Y/All aggregated token chart (the sub-day ranges are timestamp slices of the same 5-minutely 1-day response, refused when too few real points exist; `tokenized_total_volumes` is rolling 24h volume, so it appears only in the tooltip, never as per-interval bars), fetched lazily one asset/range at a time and cached (5m–6h); shorter real histories are labelled with their start date, never stretched |
| `GET /exchange_rates` + `GET /simple/price` | Analyst | Every display-currency row plus SOL/USDC, cached 15 minutes; the same rows supply a small indicative FX context row (XAU/USD, XAG/USD, EUR/USD, GBP/USD, USD/JPY, AUD/USD, USD/CHF, USD/CAD, NZD/USD, USD/CNY, USD/IDR), labelled not a broker feed; each item opens the separate daily reference detail below, and the indicative reading is never mixed into that series. All scoring stays USD; conversion is display-only and falls back to USD without a rate |
| `GET /onchain/networks/solana/tokens/{address}/pools?include=dex` | All | Solana pools per mint: price, reserves, 24h volume/change, DEX names. The UI shows up to the 8 deepest base-token pools with at least $1k reserve, and states how many are shown, how many clear $1k, and how many base-token pools the API returned for the mint |
| `GET /coins/markets?order=market_cap_desc&per_page=100&sparkline=true&price_change_percentage=1h,24h,7d` | Analyst | One two-minute-cached call for market context only: the Market tab's separate Top crypto segment (CoinGecko's own top 100, price/1h/24h/7d/market cap/24h volume/circulating supply/7-day sparkline, first 50 shown then Load more, rows open an internal context page, no verdict) and the Market context strip (first 10 non-stablecoins with a real 24h) |
| `GET /onchain/networks/solana/tokens/{address}/ohlcv/{minute\|hour\|day}` | Analyst key used here | Real pool OHLCV candles 1m/5m/15m/1h/4h/12h/1d from the token's most liquid pool, one lazy call per asset/interval, cached 1 minute–1 hour by interval; fewer than eight real candles is an error, never filler |
| `GET /onchain/networks/solana/pools/{pool}/trades` + `GET /onchain/networks/solana/tokens/{address}/info` + `.../holders_chart` | Analyst | Lazy pool activity per stock/ETF token: last main-pool swap, swaps in 24h, holder count and holder snapshots, five-minute cache; context, not a signal |
| `GET /global` + `GET /global/market_cap_chart?days=30` + `GET /global/fear_and_greed_chart?days=30` | Analyst key used here | Market overview (total market cap, 24h volume, BTC/ETH dominance, 30-day market-cap/volume chart) and the Fear & Greed speedometer with its 30-day history; one 15-minute overview cache, context only |
| `GET /search/trending` + `GET /coins/top_gainers_losers?duration=24h&top_coins=300` + `GET /derivatives?include_tickers=unexpired` + `GET /coins/list/new` | Analyst key used here | Same 15-minute overview cache: trending searches, official 24h gainers/losers, the largest-open-interest BTC/SOL perpetual per coin plus a derivatives list (venue named, never a signal), and newly activated coins (no price shown until one is opened) |
| `GET /coins/{id}` | Analyst key used here | Internal coin page detail, cached 5 minutes: price, 1h/24h/7d/30d/1y when present, 24h range, market cap/FDV/supply/ATH/ATL, categories, localised name and description when CoinGecko has them, and CoinGecko's community up/down vote percentages (detail page only, labelled context) |
| `GET /coins/{id}/market_chart?days=1\|7\|30\|90\|365\|max` | Analyst key used here | Coin area chart 24H/7D/30D/90D/1Y/All, cached per range (5 minutes–6 hours); its `total_volumes` is a rolling 24h figure shown only in the tooltip, and History/CSV use the last real point per UTC day |
| `GET /coins/{id}/ohlc` | Analyst key used here | Lazy coin candles 30m/1h/4h/12h/1d/4d (auto granularity plus paid `interval=hourly`/`daily`; 12h is exact UTC-bucket aggregation of real hourly candles), cached 5–60 minutes by timeframe. This endpoint has no per-candle volume, so none — and no VWAP — is invented |
| `GET /coins/{id}/tickers?page=1` | Analyst key used here | Where it trades: top spot venues by 24h volume, stale/anomalous/futures-like rows and prices over 10% from the coin price removed, trust shown only when the API returns it, no trade links; 15-minute cache |
| `GET /coins/categories/list` + `GET /coins/markets?category=...` | Analyst key used here | Same-CoinGecko-category coins on the coin page; categories list cached 24 hours, category markets 30 minutes |
| `GET /news?language=...` (+ `coin_id=solana`) | Analyst | Original CoinGecko headlines in the UI language (all 12 codes), Solana/RWA first, 30-minute cache (below) |
| Public fallback: `GET https://api.geckoterminal.com/api/v2/networks/solana/tokens/{mint}/pools` | Keyless, rate-limited | Same onchain pool fields before an Analyst key exists |

Official non-CoinGecko complements, never the core and never a substitute
price (the brief welcomes other APIs beside the CoinGecko core): the
European Central Bank's daily euro reference rates and Frankfurter v2
blended central-bank rates for the daily FX/XAU/XAG detail (below),
Jupiter's keyless lite quote API (`lite-api.jup.ag/swap/v1/quote`,
read-only route quote, 30-second cache, no transaction), SEC EDGAR
submissions (`data.sec.gov`, curated CIKs, 6-hour cache), and Solana's
public RPC (`getTokenAccountsByOwner`, read-only, no cache). CoinGecko
artwork (coin logos, news photos) is served same-origin through a narrow
`/api/img` proxy that allows exactly the two CoinGecko image hosts the API
itself returns — https only, no redirects, raster types only, size-capped;
the bytes are the API's own image, never redrawn. The browser only ever
talks to TickerOwl's own routes: `/api/health`, `/api/assets`,
`/api/chart`, `/api/candles`, `/api/news`, `/api/activity`, `/api/quote`,
`/api/company`, `/api/coin`, `/api/fx`, `/api/wallet` and `/api/img`.

**Daily FX/XAU/XAG reference detail** (`GET /api/fx?pair=...&range=90d|1y|5y`,
allowlisted pairs only). A source audit on 2026-12-13 found no free,
keyless, licence-clean spot forex/XAU OHLC for a public site, so this is
deliberately one honest value per day, never candles: ECB euro reference
rates for EUR/USD, GBP/USD, USD/JPY, USD/IDR, AUD/USD, USD/CHF, USD/CNY,
USD/CAD and NZD/USD (one cached ECB call per range; USD pairs other than
EUR/USD are cross rates calculated by TickerOwl from the same date's two
legs and labelled as calculated, as the ECB requires; information only,
not a live or transaction price, no weekends or TARGET holidays), and
Frankfurter v2 blended central-bank rates for XAU/XAG in USD per troy ounce
(not spot or LBMA; weekend dates can carry the latest published
observations, and the label says so). Six-hour in-memory cache per
upstream and range, last good copy labelled stale when a source does not
answer, an honest error when there is none. The page shows the last daily
observation with its date, change versus the previous observation / 30
days / 1 year from real points, a line/area chart on a time axis, and
optional descriptive analysis from the daily values only (MA 7/25
observations, EMA, RSI, MACD, Bollinger, last-value line, two-point
trendline — no volume, VWAP, ATR, stochastic or Fibonacci is invented).
No Owl Score, and the pair unit never follows the display-currency picker.
Real gold-token candles stay on the CoinGecko coin page: XAU links to PAX
Gold (PAXG), labelled a 24/7 gold-backed token, not spot XAU.

**Honesty constraint found in the docs:** CoinGecko states
`tokenized_market_data` is the aggregated onchain tokenized market, *not* the
underlying asset's spot market. TickerOwl therefore never claims a live
underlying-stock price. It compares the main Solana pool with (a) the
CoinGecko aggregated tokenized price in Analyst mode, or (b) a
liquidity-weighted Solana pool average in public mode, and labels which one
is on screen.

Scores and labels are computed by TickerOwl from transparent rules in `lib.mjs`
(price distance, liquidity depth, cross-pool spread, regular US market
hours). They are not CoinGecko fields and not investment advice. The venue
median and 30-day range position are likewise TickerOwl calculations over
CoinGecko rows, with the filtering rules in `lib.mjs` and unit tests.

Verified live with the hackathon Analyst key on 2026-12-12 for the first
eight assets: each returned an aggregated reference, Solana pools, 57–88
live venues, and a 30-day chart, with no upstream errors. MSFTx, METAx,
CRCLx, COINx and GLDx were checked that day against real public Solana
pools and their on-chain issuer metadata, and SLVx against its real very
thin pool. The six newest catalogue entries (SPCXx, GMEx, HOODx, MCDx,
AVGOx, PLTRx), the full 20-asset Analyst responses, the 12-language UI and
the coin OHLC timeframes still need the post-deploy live check on the
deployed build, so this README does not claim them as live-verified yet;
unit tests and local runs are not presented as live proof. Caches are
in-memory per server/Function instance: assets and Top 100 two minutes,
references/depth and news thirty minutes, currencies and overview fifteen
minutes, daily FX/metals six hours, charts and candles per range/interval
as tabled above. A slow optional section past its soft budget is named in
`degraded` and the UI says so in a plain note, instead of silently
showing an old or empty section.

**Data by CoinGecko API.** Solana onchain pool data via GeckoTerminal.
In the app, "Data powered by CoinGecko" with the official CoinGecko API
logo and "On-chain data powered by GeckoTerminal" are permanent in the
footer of every view, and data surfaces carry their own source and update
time (CoinGecko News, context and overview stamps, chart and Ask Owl
source lines, the coin page's CoinGecko link).

## How Solana is used

The pool numbers in the verdict come from Solana onchain DEX pools for 20
real xStocks token mints — 16 stocks (TSLAx, AAPLx, NVDAx, GOOGLx, AMZNx,
MSTRx, MSFTx, METAx, CRCLx, COINx, SPCXx, GMEx, HOODx, MCDx, AVGOx, PLTRx)
and 4 ETFs (SPYx, QQQx, SLVx, GLDx), US stocks/ETFs only so the New York
session check stays truthful — filtered so the asset is the pool's base
token. (The remaining verdict inputs are the labelled reference price and
the scheduled US session, above.) The app shows the mint address, main
pool, competing pools and DEXes, reserves, 24h volume, pool candles and
activity, links each pool to its official GeckoTerminal page, preselects
the mint in a Jupiter deep link, and can read a pasted public address's
SPL/Token-2022 accounts from Solana's public RPC. No wallet connection,
signature, transaction, or spend is required — or possible — in TickerOwl.

## Architecture

- `lib.mjs` — framework-free assets, market-hours and verdict logic, reusable
  by another client.
- `api-core.mjs` — zero-dependency server-side API shared by the local
  server and the Netlify Function; per-surface in-memory caches (above),
  coalesced concurrent refreshes, a bounded lane for CoinGecko/
  GeckoTerminal calls, paced keyless requests, a cooldown after HTTP 429,
  in-memory last-good data labelled stale when reused, a soft time budget
  so a slow optional section returns its last good copy (named in
  `degraded`) instead of holding the verdict hostage, and the API key
  kept server-side.
- `server.mjs` — local Node server for the static UI plus that API.
- `netlify/functions/api.mjs` — hosted `/api/*` Function; it reads
  `COINGECKO_API_KEY` only from the host environment.
- `public/` — consumer UI in English by default, with a 12-language selector (English, Bahasa Indonesia, Español,
  Português, Tiếng Việt, 简体中文, 日本語, 한국어, हिन्दी, Français, Türkçe,
  ไทย): daily check, explicit watchlist tab in local
  storage, the seven score points shown one by one with pass/fail, lowest
  pool price and cheapest-to-dearest gap in dollars per token, an
  after-hours gap versus the reference, a NYSE open/close countdown from the
  scheduled calendar, purchase-size pressure estimate with $100/$500/$1,000/$5,000/
  $25,000/$100,000 presets, a logarithmic $10–$100,000 quick slider and an uncapped custom
  dollar amount (amounts outside the slider stay exact and are labelled;
  oversized orders warn that the pool cannot fill them near the shown price;
  labelled rough, not a quote), clickable pool rows linking to the official
  GeckoTerminal pool page,
  searchable, filterable (all/stocks/ETFs/crypto/watchlist), sortable
  market table with 7-day CoinGecko sparklines, a price header and stats
  rail, a flag-and-full-name language menu and a searchable currency menu
  (flags for the suggested currencies), shareable links
  (`?view=&asset=&lang=&currency=`, plus `coin=` or `list=` where they
  apply), a two-way currency ↔ token estimate, and interactive 30m/1H/6H/24H/7D/30D/90D/1Y/All charts with hairline price grid, direction-coloured gradient, last-price line, expand toggle, crosshair tooltip (price, change in range, rolling 24h volume)
  and keyboard scrubbing, a labelled low–today–high range for the active timeframe, a
  labelled pool rows, copy-token-address with visible feedback, skeleton /
  error / stale states, and refresh that keeps your asset and scroll position,
  prominent data age, a traffic-light summary above the fold on phones, the
  four prices in order (main, reference, middle price elsewhere, cheapest
  pool), New York event times always labelled ET, and a Jupiter deep link
  beside the pool conclusion that preselects the token
  (`jup.ag/swap?sell=<USDC mint>&buy=<mint>`) — Jupiter may route through a
  different pool; a separate button fetches Jupiter's read-only route
  quote for a fixed US$100 check, timestamped and labelled not an order,
  and TickerOwl executes nothing. Phones get bottom navigation and
  list-style rows. "Data powered by CoinGecko" (official CoinGecko API logo
  asset, self-hosted unmodified and linked) and "On-chain data powered by GeckoTerminal"
  plus a GitHub link are permanent in the column footer, per CoinGecko's
  attribution guide. A Learn tab explains the seven open rules, data
  sources, limits and local-only privacy; each asset page answers four
  questions from its own live reading (closed-market trading, liquidity,
  token versus share, data source) and links the other readable tokens
  of the same type (stocks with stocks, ETFs with ETFs).

Fourteen token logos are cached locally in `public/logos/` as unmodified
official images, so a slow image CDN cannot leave blanks for them;
initials remain the fallback everywhere. The first eight are the images
returned by the CoinGecko API, MSFTx, METAx, CRCLx, COINx and GLDx use the
PNG named in each mint's own on-chain Token-2022 metadata, hosted by the
issuer at `xstocks-metadata.backed.fi` (mint → metadata JSON → `image`,
checked 2026-12-12; nothing was redrawn), and SLVx is cached locally too.
The six newest tokens have no local file: in Analyst mode they use the
image CoinGecko's RWA response returns, through the same-origin image
proxy above, and initials when that is absent (including public mode).
Coin logos and news photos likewise come from the CoinGecko API. Company,
token and CoinGecko marks remain their owners' trademarks, shown
unmodified only to identify the asset or the data source, and the owl is
TickerOwl's own (below).
Inter is OFL 1.1 (`public/fonts/OFL.txt`). No licence file is included for
the TickerOwl code itself.

## Limits

- Regular New York hours plus scheduled NYSE holidays and 13:00 early closes
  for 2026–2028; unscheduled halts/closures and later years are not covered.
- Curated 20 US stock/ETF tokens. This is a monitor, so SLVx is included
  with a very-thin-pool badge and its real ~$3k main pool shown, not hidden;
  empty pools (IWMx/VOOx) and incoherent data (TQQQx pools around twice the
  reference) stay out, and VTIx (one ~$1.5k pool, one $25 swap, no second
  pool to disagree with) was left out on the 2026-12-12 evidence.
- A stock token is not an ordinary share; issuer, rights and regional rules
  may differ. TickerOwl does not sell anything, and it describes current
  conditions only — it never predicts where a price will go.
- No live underlying-stock spot price anywhere (above), no zoom/pan on
  charts (expand and scrub only), no push notifications (pins and
  since-your-last-check are local to one browser), no account, no AI chat,
  and no offline mode: the manifest and icons exist, but there is no
  service worker.
- Keyless public mode is deliberately narrower: Solana pools from public
  GeckoTerminal (paced, so a cold load is slow), the light against a
  liquidity-weighted pool average, the agenda, and the read-only
  wallet/Jupiter/SEC complements, and the keyless ECB/Frankfurter daily
  FX detail by direct link (the strip that normally opens it is CoinGecko
  data). References, venues, token and coin
  charts and candles, Top 100 and coin pages, overview, news, activity
  and display currencies need the server-side CoinGecko key; without it
  those surfaces are off or empty rather than faked, and prices stay USD.
- Cold start: caches live in one warm server/Function instance, so a cold
  instance refetches upstream data (bounded and coalesced, with the soft
  budget above); a rate-limited upstream can mean labelled last-good data
  or missing optional sections, never invented numbers.
- Translations: the seven newest language packs (简体中文, 日本語, 한국어,
  हिन्दी, Français, Türkçe, ไทย) are complete key-for-key but not
  native-reviewed. Countdown units and Ask Owl are localised in all 12
  (suggestion chips carry an explicit intent, and free text matches
  tickers, asset names and per-language topic keywords), but Ask Owl is
  deterministic keyword matching, not language understanding, so a phrasing
  outside those keywords still gets the honest no-match answer. Inter
  covers latin and Vietnamese; other scripts
  use the system font.
- The Jupiter quote button checks a fixed US$100 route; the size simulator
  itself is uncapped paper math, not a quote. SEC filings exist only where
  EDGAR has matching recent forms, and a thin or empty pool can leave a
  token unreadable — shown as such, not scored.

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
upstream data again. The public address is
https://bell-weather.netlify.app/ (Netlify Free, no card, earlier
working-name slug); the Jupiter deep link was clicked in a real browser on
2026-12-12 and landed with USDC → TSLAx preselected. Before submission
this exact build must be deployed there and checked live, the 2–4
screenshots/GIF captured from it, and the ≤3-minute demo video recorded —
none of that is claimed here yet. See `DEPLOY.md`.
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
modest per-interval limits), per-interval volume bars, OHLC + volume + change in the
header OHLCV readout (never a tooltip over the candles), hairline grid, last price, high/low, toggleable MA7/MA25
when enough candles exist, expand, touch and keyboard scrubbing, per-interval
server cache. Intervals without swaps are skipped upstream and stay skipped;
fewer than eight real candles is an honest error, never filled in.
Optional descriptive analysis (below) is computed from those real candles;
nothing is invented for sparse intervals, and there is no zoom/pan.

Coin candles are the separate CoinGecko OHLC endpoint tabled above:
30m/1h/4h/12h/1d/4d, 12h aggregated exactly from real hourly candles, no
per-candle volume and therefore no volume bars or VWAP on coins.


## Currencies, news, agenda, type

- **Every CoinGecko currency**: the single cached `/exchange_rates` call
  already returns all fiat, crypto and commodity rows; the server keeps
  them all with CoinGecko's name/type/unit metadata (SOL/USDC from
  `/simple/price`), no per-currency calls. Searchable picker: Suggested,
  Fiat, Crypto, Commodities. Internal math stays USD; tiny BTC/XAU values
  keep significant digits and SATS/VND/IDR stay whole.
- **News** (News page): up to eight CoinGecko `/news` original headlines in
  the UI language (en/id/es/pt/vi/zh/ja/ko/hi/fr/tr/th), watchlist matches
  and Solana-tagged or tokenized-stock/RWA headlines first, then latest
  crypto, 30-minute cache, https-only links, CoinGecko-hosted images only.
  Metadata labels only — no added sentiment, summary or prediction, and a
  language with few headlines simply shows few. CoinGecko has no economic
  calendar, so none is scraped.
- **Market agenda** (News page): official dates only — FOMC decisions
  (federalreserve.gov, tentative until confirmed, through 2028-01-26; the
  October 2027 strategy meeting is not a decision), BLS CPI and Employment
  Situation (bls.gov, 08:30 ET, through December 2027), NYSE holidays and
  early closes from the code table. ET plus the reader's local time and a
  countdown; no forecast/actual/previous numbers.
- **Inter** variable font self-hosted (Google Fonts v21 latin + vietnamese
  subsets, OFL 1.1 in `public/fonts/OFL.txt`), tabular numbers; 简体中文,
  日本語, 한국어, हिन्दी and ไทย render in the system font.


## Context is separate from the verdict

Stock and ETF tokens are the default Market view and the only assets with a
TickerOwl light. Crypto is context: a separate Top crypto segment with
CoinGecko's top 100 and a Market strip with the first 10 non-stablecoins, both
from the same two-minute-cached `/coins/markets` call, labelled with
CoinGecko's update time rather than pretending to tick every second. A crypto
row opens an internal context page (below); external links there are a
small CoinGecko source link and, when the API gives them, the coin's
official site and whitepaper. The FX row is
indicative CoinGecko conversion math (XAU/XAG are reciprocals of the
troy-ounce exchange-rates rows), explicitly not a broker or trading
feed; clicking an item opens the separate ECB/Frankfurter daily reference
detail above, where that indicative reading is shown as a different,
newer number and never mixed into the daily series. Since-the-last-close drift uses the real CoinGecko history point nearest
the scheduled NYSE close and labels that timestamp; if no point is close
enough, nothing is shown. An agenda event inside 48 hours also gets one line
on Today and News.

## Market overview, data answers, token detail

- **Market overview** (Market page, hideable): CoinGecko
  Analyst `/global` + `/global/market_cap_chart?days=30`, 15-minute cache —
  total market cap + 24h, 24h volume, BTC/ETH dominance, an interactive
  30-day market-cap line with volume bars (pointer/keyboard readout, no
  misleading second axis), and the CoinGecko update time. The three summary
  bullets are deterministic from data already on the page (token breadth,
  global numbers, next official agenda item with its source); a missing
  input removes its bullet. No copied CoinGecko text, no invented causes.
  If the chart call fails or is rate-limited, the stats stay and the chart
  is omitted; the verdict never depends on it.
- **Ask Owl** (its own page in the main navigation): type an asset, ticker
  or topic, or tap one of 16 suggested questions. Answers are read directly
  from the current CoinGecko/TickerOwl data — tokens, Bitcoin and the Top 100,
  trending, gainers/losers, Fear & Greed, XAU/FX, news, agenda, thin pools,
  gaps, drift and your watchlist — with the asset logo when one is
  available, numbers, source, update time and an internal link. Typed
  keyword matching, not language understanding (see Limits). Deliberately labelled "answers
  from data — not AI": free server-side LLM routes were audited on
  2026-12-12 and none was reliable and safe for a public production site
  without a key or signup, so no fake AI is shipped. Unknown topics and
  prediction questions get an honest no-data answer. No prediction, signal
  or advice.
- **Token detail**: sticky Summary/Info/Simulator/Pools/News/Similar/History
  anchors (one scrolling row on phones),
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
- Brand mark is TickerOwl's own original owl on a deep-teal squircle
  (mint shield-shaped owl, two large eyes, amber beak, a cream chart line
  rising across the base), chosen by the owner from generated options and
  shipped as clean PNG header, favicon and PWA 192/512/maskable icons,
  checked small in light and dark themes.
  Layout patterns were studied across 12 top-tier platforms; identity,
  copy, order and the Owl Score are TickerOwl's own.

## Redesign, themes, analysis, official complements (2026-12-12)

The interface is a dense daily market platform in light, dark, or system
theme (persistent, no wrong-theme flash): global strip, header search across
the curated tokens and the CoinGecko top 100, highlights, and the verdict
first. CoinGecko additions, all cached and labelled context only:
`/search/trending`, `/coins/top_gainers_losers` (top 300, 24h),
`/global/fear_and_greed_chart`, a BTC/SOL perpetuals context line from
`/derivatives` (largest open interest per coin plus a derivatives list,
venue named, never a signal), `/coins/list/new`, and token
`holders_chart` snapshots. TickerOwl's own surfaces stay central:
the 7-check light, a gap map of main pools versus their references, drift
since the last US close, session window, pool split, size-pressure simulator,
pins until Calm, since-last-check, and a read-only wallet exit check.

Optional candle analysis (EMA 12/26, RSI 14, MACD, Bollinger, Fibonacci,
a saved horizontal line and a locally saved two-point trendline, plus VWAP
only where real volume exists) is computed in `lib.mjs` from the real pool
OHLCV or coin OHLC; sparse intervals disable what they cannot support,
and it is descriptive only, never a signal. Official
complements never replace CoinGecko: a timestamped read-only Jupiter route
quote (no transaction), SEC EDGAR company filings, and Solana public RPC.

## Pages, and the internal crypto context page

TickerOwl's own features lead; generic market patterns are only the
tidiness standard, not another platform's layout, brand or copy.

- **Today** — the first-visit beginner guide when it has not been
  dismissed, the selected token's Owl Score first, then the
  crypto context cards with the Fear & Greed speedometer clearly visible
  (plus trending and gainers/losers), the Pool gap map with a round official
  logo on tiles that have one (initials otherwise), the session briefing / since-your-last-check /
  pinned-until-Calm cards, and a five-token preview linking to Market. No full table, global
  overview, news or agenda is stacked here.
- **Market** — CoinGecko global overview, the full 20-token table and Top
  crypto 100 (first 50, then Load more) with search/filter/sort and
  column choices, top-coin and indicative FX/XAU context, the BTC/SOL
  perpetuals line, and tabs into list pages for trending, gainers, losers,
  Fear & Greed history, derivatives, newly listed coins and recently
  viewed tokens.
- **Ask Owl** — data answers (not AI) from a typed asset/topic or 16
  suggested questions, with source, update time and internal links.
- **News** — the under-48-hour line when one exists, CoinGecko headlines,
  and the official Fed/BLS/NYSE agenda.
- **Watch** — since-last-check and pins, watched tokens, watched coins, and
  the read-only Solana wallet exit check.
- **Learn** — the seven open rules, a plain-words glossary, sources,
  limits, local-only privacy, and reopening the beginner guide.
- **Token detail** (by click, shareable URL, breadcrumb) — verdict, reasons
  and the seven checks before the chart; then pool ladder, size-pressure
  simulator and pools, and only afterwards news/info/activity/SEC/history.
- **Crypto context page** (by click, shareable URL, breadcrumb, Market stays
  highlighted) — deliberately no Owl Score, verdict, signal or prediction.
  TickerOwl's own anchors: Context (price, 1h/24h/7d/30d/1y when the API
  gives them, a visual 24h range, CoinGecko community up/down votes on
  this detail page only, area chart, lazy real CoinGecko OHLC candles
  30m/1h/4h/12h/1d/4d — that endpoint has no per-candle volume, so none
  is invented, and the grouped 12h is labelled — stats, a coin ↔
  selected-currency
  converter, related CoinGecko headlines), Where it trades (top spot venues
  by 24h volume from `/coins/{id}/tickers`, stale/anomalous/futures and
  prices over 10% from the coin price removed, trust shown only when the API
  returns it, no trade links), same-CoinGecko-category coins (categories
  list cached 24h, category markets 30 minutes), History (last real point
  per UTC day from the fetched range, plus CSV download), and About.
  Watchlist and share are local. Detail is cached 5 minutes, tickers 15,
  charts/OHLC per range; an optional panel failing never takes the page down.

Probed live server-side on 2026-12-12 (key never printed): Bitcoin tickers
200 with 100 rows (trust_score null on page 1, so no trust column is faked),
OHLC 200 for 1/7/30/90/365/max days, categories list and category markets
200, and the app's own `/api/coin` returning 10 filtered spot venues and
six same-category coins with no verdict field. That probe predates the
current 30m–4d timeframe set, which still needs the post-deploy live
check above.

Rejected on purpose: trading/Buy, accounts, ads, community, AI chat, yield,
liquidations, airdrops, TickerOwl-invented sentiment and price predictions
(the only sentiment shown is CoinGecko's own community up/down votes, on
the coin detail page, labelled context). Treasuries and
market-cycle pages are also rejected for this build: a treasury table would
need per-coin company-holdings coverage we have not verified across coins,
and "cycle" phases have no open, reproducible methodology we can show a
consumer — both would dilute the Solana stock-token core. No separate
exchanges or categories directory is built near the deadline either; spot
venues and one same-category row on the coin page carry the useful part at
a fraction of the quota.
