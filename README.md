# TickerOwl — check a Solana stock or ETF token before you buy, then keep watching it

Stock and ETF tokens keep trading on Solana while the US market sleeps. An
open pool is not always a fair pool: it can be thin, far from its reference
price, or out of step with the other Solana pools. TickerOwl turns that into
one plain-language answer an ordinary person can use before any transaction:
**Calm, Choppy, or better to wait** — with the seven open checks behind it,
a test of your amount, and a way to keep watching the token. That is the
whole product. There is no generic crypto market, coin detail, market-cap or
dominance overview, Fear & Greed, FX or gold page, derivatives page, or
general-news page. TickerOwl executes no trade, requires no account or
wallet connection, and is a conditions check, not a forecast or advice.

**Start with what you were given.** The big input on Today (and the header
search) accepts a name, a ticker, an exact Solana token address, or a
Jupiter, GeckoTerminal or Solscan link containing one. Addresses are
validated as 32-byte base58, case-sensitive, and matched only against the
TickerOwl stock & ETF catalog (the 20-token core plus the lazy catalog
below). A match opens a confirmed card with the token's logo, the
plain-language verdict and its light, in one vocabulary (for example
"Choppy" with "A little choppy — go slowly", or "Wait" with "Better to
wait"), the Owl Score, the address, price versus reference,
liquidity, the US session, source and time with its time zone, and a share
button. An unknown valid address gets **no score and is not scanned
upstream**; a malformed address and an ambiguous pool address are refused
in plain words. **X posts are not fetched**: there is no safe, reliable
official route without a login or key before the deadline (protected posts,
terms, and server-side request forgery risk), so a link without an address
asks for the address itself instead of guessing.

In this build (Analyst mode unless stated otherwise; the keyless public mode
is narrower — see Limits):

- **Verdict and Owl Score**: one light — Calm, Choppy, or better to wait —
  named the same way on Today, the address card, the token detail and Owl
  AI, with a 0–7 Owl Score whose seven checks are shown one by one with
  pass/fail: price distance from the reference, main-pool depth, agreement
  between Solana pools, and the regular US session. Score segments follow
  the light's colour. Nothing is a black box, and the data age is on screen.
- **Stock/ETF tokens**: a 20-token curated core plus a lazy catalog of 83
  audit-screened Solana candidates beyond it (the audit snapshot is dated
  2026-12-12; its reserves are never shown as live), checked live one page
  at a time (real Solana pool + CoinGecko RWA reference + 7-day history;
  thin pools labelled, incoherent or unverifiable rows held back — in the
  local check on 2026-12-13, 72 of 83 had a live pool, a reference and a
  7-day history and were shown, 35 of them thin-labelled, and 11 were held
  back; that is a dated reading, not a fixed catalogue size), "Distance from the reference" tiles
  (main pools versus their references), drift since the US close, best pool,
  an uncapped size-pressure simulator (with the size up to which pressure
  in that one pool stays light), a pool ladder, a read-only Jupiter route
  quote for a fixed US$100 check, and SEC EDGAR filings where they exist.
- **Simple charts**: Area and Candles, deliberately plain for non-traders —
  price or candles, timeframe, a crosshair readout, real volume where the
  source has it, and expand. No trader indicators, indicator panels or
  drawing tools, and no zoom/pan. Solana pool candles
  (1m/5m/15m/1h/4h/12h/1d) carry real OHLCV volume.
- **Yours, locally**: a watchlist of stock/ETF tokens (full names, price,
  labelled 24-hour change and score, on phone and desktop), since your last
  check, pins until Calm, recently viewed tokens, and the read-only Wallet
  page below. Saved catalog tokens are restored after a reload.
- **US market agenda and related news**: official Fed/BLS/NYSE dates
  including PPI (below); original CoinGecko headlines only inside a token
  detail, only when they really match that token.
- **Owl AI**: loads the relevant CoinGecko/catalog/activity data first and
  answers from it, with a label on every answer. The page is wired to an
  optional server-side Cloudflare Workers AI explanation of that snapshot,
  with a deterministic data fallback; **no real AI answer has been proven
  live yet**, so the AI is not claimed as working in this build (below).
- **For everyone**: a first-visit beginner guide (pick a stock, read the
  light, open the seven checks; reopenable from Learn), 12 languages,
  display-currency conversion in Analyst mode, light/dark/system themes,
  phone bottom navigation, and shareable URLs.

The interface is in **English by default**, with Bahasa Indonesia, Español,
Português, Tiếng Việt, 简体中文, 日本語, 한국어, हिन्दी, Français, Türkçe and
ไทย available from the language selector. The interface strings — verdicts,
reasons, errors, disclaimer and attribution — are translated in all 12, not
just the headline; upstream content follows the source (CoinGecko headlines
are requested in the UI language, and SEC filing names stay as filed).
**Ten of the twelve languages are not native-reviewed** (see Limits). Built
during the Superteam × CoinGecko **Long Tail** hackathon, December 2026, for
one track only: Consumer Apps with CoinGecko Data.

**Live app: https://bell-weather.netlify.app/** · Public repo: https://github.com/zeroxfive05/bell-weather

**Submission blockers until deployment:** the URL and repo above still carry
the earlier working-name slug, and this build has **not yet been verified at
that URL**. The ≤3-minute demo video does not exist yet, and the screenshots
below are still missing. Nothing here claims this build is live, final, or
ready to submit.

## Screenshots

> **Placeholder — the required 2–4 screenshots/GIF are not in this README
> yet, so that requirement is not met.** They must be captured from the
> deployed final build with real data, all from one build, and inserted
> here. Older local screenshots mixed across builds are deliberately not
> presented as final or live.

## Why open it again tomorrow?

- **Today's session briefing** — whether the regular US session is open,
  New York time, the next scheduled open/close, and breadth across the
  readable tokens in the 20-token core, shown as readable/total (for example
  19/20 if one reading is unavailable) rather than presenting a partial
  reading as the catalogue size.
- **Since your last check** — the browser locally saves each asset's
  verdict, score and main-pool USD price. A comparison is shown only after
  at least four hours, so auto-refresh cannot manufacture a daily change;
  then the fresh reading becomes the next baseline. It follows the
  watchlist, or the tokens it names on screen (TSLAx · SPYx · NVDAx) when
  the watchlist is empty. Nothing is sent to a server.
- **Pinned until Calm** — pin an asset and it stays in the briefing with its
  current light and score until it turns Calm. This is explicitly a local
  reminder, not a push notification.
- **The agenda** — the next official US dates that can move the home market
  while the tokens keep trading (below).

## Wallet page (read-only, 20 core tokens only)

The wallet check has its own page under Watch (`?view=wallet`, also in the
footer); the main navigation stays six items. Paste a public Solana address
— no connect, no signature, no transaction, and the address is never stored
or cached. The server reads CoinGecko Analyst
`/onchain/wallets/{address}/balances` (`networks=solana`,
`token_type=non_native`, the documented `per_page=100` maximum, no
value/reserve minimum that could drop a thin core token), pages until
`total_holdings` is exhausted, and keeps only the **20 core stock & ETF
tokens by exact mint address. The extended lazy catalog is not checked
here**, and the page says so in every language: an empty result means
"none of these 20", not "nothing at all". A wallet past 10,000 non-native
holdings is refused plainly rather than returned partial. The bound is
deliberate: only the core is already loaded with a price, verdict and exit
estimate, and a balance whose price is missing still shows, unvalued.

Where holdings are returned, the code shows paper value versus a rough
constant-product exit from the main pool alone, before fees — explicitly not
a quote, since routers may split routes — and an allocation donut by paper
value (no buy price, so no P&L; hiding balances hides the donut too).
xStocks carry Token-2022 Scaled UI Amount (probed on chain 2026-12-13: 10 of
20 mints had an effective multiplier above 1, MCDx 1.026136). CoinGecko's
`balance` equalled `balance_raw / 10^decimals` exactly for every core row
checked live on 2026-12-14 — raw tokens, not the wallet-style scaled
display balance — so the page names that basis in all 12 languages and
values the raw tokens the pool price is per. If CoinGecko ever reports a
scaled balance, the code carries it as the display balance without
double-scaling.

**Proof state:** proven live locally on 2026-12-14 through the app itself:
a public top holder (found via CoinGecko top holders) returned all 20 core
mints in about 3.6 seconds, an unused address returned zero, and a
422-row filtered read paged 100/100/100/100/22 with no duplicates. Invalid
addresses are refused before any upstream call; error and timeout states
are covered by local intercepts and unit tests. The live deployed build is
still unproven (Limits). No Solana RPC is used anywhere in the app.
Sharing is separate: a token result can be shared as one plain-text line
plus its link; a wallet address is never part of it.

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

`.env.example` contains names only, no real values: an empty
`COINGECKO_API_KEY=`, `PORT=4173` (change it if 4173 is taken), and the
optional Owl AI pair `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_AI_TOKEN` plus an
optional `CLOUDFLARE_AI_MODEL` override. Check `GET /api/health` — it answers
`{"ok":true,"mode":"analyst"}` with a key and `"mode":"public"` without.
Without a key the server uses the public GeckoTerminal API, the UI labels
itself **public data mode**, and the CoinGecko-key surfaces are off (see
Limits). With a key it uses CoinGecko Analyst endpoints. Keys are read only
server-side (`server.mjs` locally, the Netlify Function when hosted) from the
environment; they are never sent to the browser or committed. Locally the
server loads a gitignored `.env` beside `server.mjs`; on a host, set the
variables in the host's environment settings instead. An existing environment
value always wins. Leaving Cloudflare unset is supported: `/api/ask` returns
503 and the deterministic data answers carry the page.

## How CoinGecko API is used

CoinGecko data is the product, not decoration: the RWA reference, the Solana
pools, the charts, holders and trades, exchange-rate conversion and the
related detail headlines are what move the verdict.

| Endpoint | Plan / mode in this build | Use in TickerOwl |
|---|---|---|
| `GET /rwas/markets?asset_type=stock\|etf` | All plans incl. Demo | Aggregated tokenized reference price, 24h range/volume and 7-day sparkline for the 20 curated symbols (the response also carries a tokenized market-cap field; no market-cap surface is shown) |
| `GET /rwas/{id}/tickers` | Basic and above (Analyst included) | "Solana vs. everywhere else": median price across live venues/chains after removing CoinGecko-flagged anomalies, stale rows and broken pairs |
| `GET /rwas/{id}/market_chart?days=1\|7\|30\|90\|365\|max` | Basic and above (Analyst included) | 30m/1H/6H/24H/7D/30D/90D/1Y/All aggregated token chart (the sub-day ranges are timestamp slices of the same 5-minutely 1-day response, refused when too few real points exist; `tokenized_total_volumes` is rolling 24h volume, so it appears only in the tooltip, never as per-interval bars), fetched lazily one asset/range at a time and cached (5m–6h); shorter real histories are labelled with their start date, never stretched |
| `GET /exchange_rates` + `GET /simple/price` | Analyst | Display-currency conversion only, cached 15 minutes (below). All scoring stays USD; conversion falls back to USD without a rate. There is no FX page |
| `GET /onchain/networks/solana/tokens/{address}/pools?include=dex` | All | Solana pools per mint: price, reserves, 24h volume/change, DEX names. The UI shows up to the 8 deepest base-token pools with at least $1k reserve, and states how many are shown, how many clear $1k, and how many base-token pools the API returned for the mint. The Market table labels its column liquidity across all pools shown; the detail labels the money in the main pool |
| `GET /onchain/networks/solana/tokens/{address}/ohlcv/{minute\|hour\|day}` | Analyst key used here | Real pool OHLCV candles 1m/5m/15m/1h/4h/12h/1d from the token's most liquid pool, one lazy call per asset/interval, cached 1 minute–1 hour by interval; fewer than eight real candles is an error, never filler |
| `GET /onchain/networks/solana/pools/{pool}/trades` + `GET /onchain/networks/solana/tokens/{address}/info` + `.../holders_chart` | Analyst | Lazy pool activity per stock/ETF token: last main-pool swap, swaps in 24h, holder count and holder snapshots, five-minute cache; context, not a signal |
| `GET /news?language=...` (+ `coin_id=solana`) | Analyst | Original CoinGecko headlines, shown only inside a token detail when the id, token or name really matches, 30-minute cache. There is no general-news page |
| Public fallback: `GET https://api.geckoterminal.com/api/v2/networks/solana/tokens/{mint}/pools` | Keyless, rate-limited | Same onchain pool fields before an Analyst key exists |

The address/link check is a catalog user, not a scanner: a pasted address is
matched against the core and lazy catalog the app already knows, an unknown
address makes **no upstream call**, and a lazy match loads that one token's
catalog reading. An exact id or mint resolves to that one token.

Official non-CoinGecko complements, never the core and never a substitute
price (the brief welcomes other APIs beside the CoinGecko core): Jupiter's
keyless lite quote API (`lite-api.jup.ag/swap/v1/quote`, read-only route
quote, 30-second cache, no transaction), SEC EDGAR submissions
(`data.sec.gov`, curated CIKs, 6-hour cache), the official Fed/BLS/NYSE
agenda dates in code. Wallet balances are CoinGecko core
(`/onchain/wallets/{address}/balances`, read-only, no cache, 20 core mints). CoinGecko artwork (token logos, news
photos) is served same-origin through a narrow `/api/img` proxy that allows
exactly the two CoinGecko image hosts the API itself returns — https only, no
redirects, raster types only, size-capped; the bytes are the API's own image,
never redrawn. The browser only ever talks to TickerOwl's own routes:
`/api/health`, `/api/assets`, `/api/catalog`, `/api/chart`, `/api/candles`,
`/api/news` (related detail only), `/api/activity`, `/api/quote`,
`/api/company`, `/api/wallet`, `/api/img`, and `POST /api/ask` (the one POST
route: the optional Owl AI explanation below, which answers an honest 503
when Cloudflare is not configured or does not answer).

**Display currency is conversion, consciously.** The single cached
`/exchange_rates` call returns fiat, crypto and commodity rows, and the
searchable picker keeps those groups (Suggested, Fiat, Crypto, Commodities;
SOL/USDC from `/simple/price`) so a reader can see a token price in a unit
they think in. That is a display unit only: it opens no crypto, FX or gold
page, adds no crypto context, and never changes a score — internal math
stays USD, tiny BTC/XAU values keep significant digits, and SATS/VND/IDR stay
whole.

**Honesty constraint found in the docs:** CoinGecko states
`tokenized_market_data` is the aggregated onchain tokenized market, *not* the
underlying asset's spot market. **The reference price is therefore an
aggregated tokenized price, never a live underlying-stock spot price**, and
TickerOwl never claims one. It compares the main Solana pool with (a) the
CoinGecko aggregated tokenized price in Analyst mode, or (b) a
liquidity-weighted Solana pool average in public mode, and labels which one
is on screen.

Scores and labels are computed by TickerOwl from transparent rules in
`lib.mjs` (price distance, liquidity depth, cross-pool spread, regular US
market hours). They are not CoinGecko fields and not investment advice. The
venue median and 30-day range position are likewise TickerOwl calculations
over CoinGecko rows, with the filtering rules in `lib.mjs` and unit tests.
One server snapshot feeds every surface: the client never recomputes a score,
so Today, Market, Watch, the address card and the detail cannot disagree
within a snapshot (checked locally on 2026-12-14 with one fixed response;
scores still change between snapshots because the data changes).

Verified live with the hackathon Analyst key on 2026-12-12 for the first
eight assets: each returned an aggregated reference, Solana pools, 57–88
live venues, and a 30-day chart, with no upstream errors. MSFTx, METAx,
CRCLx, COINx and GLDx were checked that day against real public Solana pools
and their on-chain issuer metadata, and SLVx against its real very thin pool.
That is a dated reading. The six newest catalogue entries (SPCXx, GMEx,
HOODx, MCDx, AVGOx, PLTRx), the full 20-asset Analyst responses, the
12-language UI, the address/link check and the focused surface still need the
post-deploy live check on the deployed build, so this README does not claim
them as live-verified yet; unit tests and local runs are not presented as
live proof. Caches are in-memory per server/Function instance: core assets
two minutes, catalog pools ten minutes, references/depth and related news
thirty minutes, display currencies fifteen minutes, charts and candles per
range/interval as tabled above. A slow optional section past its soft budget
is named in `degraded` and the UI says so in a plain note, instead of
silently showing an old or empty section.

**Data powered by CoinGecko. On-chain data powered by GeckoTerminal.** In the
app, "Data powered by CoinGecko" with the CoinGecko API logo and "On-chain
data powered by GeckoTerminal" with the GeckoTerminal logo are permanent in
the footer of every view, in light and dark themes, self-hosted unmodified
and linked, and data surfaces carry their own source and update time with
its time zone. Their rendering on the deployed final build is part of the
post-deploy check, not claimed from local screenshots.

## How Solana is used

The pool numbers in the verdict come from Solana onchain DEX pools for 20 real
xStocks token mints — 16 stocks (TSLAx, AAPLx, NVDAx, GOOGLx, AMZNx, MSTRx,
MSFTx, METAx, CRCLx, COINx, SPCXx, GMEx, HOODx, MCDx, AVGOx, PLTRx) and 4 ETFs
(SPYx, QQQx, SLVx, GLDx), US stocks/ETFs only so the New York session check
stays truthful — filtered so the asset is the pool's base token. The lazy
catalog beyond that core is the same onchain reading, not a second data
source: each of its 83 candidates (audit snapshot 2026-12-12, above) carries
its real Solana mint, and only the page actually requested is checked — that
mint's live Solana pools through the CoinGecko onchain endpoint, filtered the
same way, plus the CoinGecko RWA reference when one exists. A catalog row gets
a light only when an eligible live pool was just proven for its mint and the
price is coherent with that reference; otherwise it is held back with the
reason, and the dated audit reserve is never presented as live liquidity.
(The remaining verdict inputs are the labelled reference price and the
scheduled US session, above.)

Solana is also how a person arrives: an exact mint address, or a Jupiter,
GeckoTerminal or Solscan link containing one, is matched to the catalog
(above) — the address someone sent you is the thing being checked, not a name
that could be a copy. The app shows the mint address, main pool, competing
pools and DEXes, reserves, 24h volume, pool candles and activity, links each
pool to its official GeckoTerminal page, preselects the mint in a Jupiter
deep link, can request Jupiter's read-only route quote, and can read a pasted
public address's balances for the 20 core mints from CoinGecko
(Wallet, above). No wallet
connection, signature, transaction, or spend is required — or possible — in
TickerOwl.

## Pages

Six main navigation items; TickerOwl's own features lead, and generic market
patterns are only the tidiness standard, not another platform's layout, brand
or copy.

- **Today** — the big name/ticker/address/link input and the selected token's
  verdict and Owl Score first, the first-visit beginner guide when it has not
  been dismissed, the session briefing / since-your-last-check /
  pinned-until-Calm cards, the "Distance from the reference" tiles, and a stock & ETF preview linking
  to Market. No full table is stacked here.
- **Market** — the full 20-token table (search, all/stocks/ETFs/watchlist
  filter, sort, column choices, 7-day CoinGecko sparklines, sticky column
  labels on desktop), the lazy live-checked catalog beyond the core (search +
  pagination, one page checked at a time, thin tokens labelled), the "Distance from the reference"
  tiles and recently viewed tokens. Old generic deep links (coin, FX, fear,
  trending, gainers, losers, derivatives, new) return here.
- **Token detail** (by click, address/link, shareable URL, breadcrumb) — the
  confirmed address card when you arrived by address, then verdict, reasons
  and the seven checks before the chart; sticky
  Summary/Info/Simulator/Pools/News/Similar/History anchors (one scrolling row
  on phones), price + 24h, the four prices in order (main, reference, middle
  price elsewhere, cheapest pool), a descriptive "what changed in the reading"
  card (light, gap, liquidity, pool activity, and a CoinGecko headline only
  when the id or title really matches — never a claimed cause), Area/Candles
  chart, pool ladder, size-pressure simulator, pools, token info (issuer,
  type, network, holders, mint, sources), SEC filings, related headlines only,
  similar tokens of the same type, a recent-history table from the 30-day
  CoinGecko history already fetched (last real point per UTC day; volume
  labelled rolling 24h), four questions answered from its own live reading,
  copy-token-address with visible feedback, and a Jupiter deep link that
  preselects the token.
- **Watch** — the tokens you starred, since your last check, and pins until
  Calm, saved only in this browser.
- **Wallet** — its own page under Watch: the read-only public-address check
  for the 20 core tokens, extended catalog explicitly not checked (above).
- **Owl AI** — a typed asset/topic or 18 suggested questions (beginner how-to
  first), answered from the CoinGecko/TickerOwl data loaded for the question,
  with source, update time and internal links (below).
- **Market agenda** — official Fed/BLS/NYSE dates only (below).
- **Learn** — the seven open rules, a plain-words glossary, sources, limits,
  local-only privacy, and reopening the beginner guide.

Rejected on purpose: trading/Buy, accounts, ads, community, open-ended or
ungrounded AI chat, yield, liquidations, airdrops, TickerOwl-invented
sentiment, price predictions, and every generic market surface named at the
top — they would dilute the one Solana stock-token problem.

## Market agenda and related news

**Agenda: official scheduled dates only.** FOMC decisions
(federalreserve.gov, tentative until confirmed, through 2028-01-26; the
October 2027 strategy meeting is not a decision), BLS CPI, Employment
Situation and **PPI** (bls.gov, 08:30 New York time; PPI on 2026-12-15 was
added from BLS's December 2026 schedule list, with 2027 dates), and NYSE
holidays and 13:00 early closes from the code table. Each row shows the New
York date and time and the reader's own local date and time from the same
instant — an early close on Thursday 24 December in New York is 01:00 on
25 December in Jakarta, and the row says exactly that — plus a countdown.
**No Actual, Forecast or Previous numbers**: there is no safe free licensed
consensus source, the keyless BLS route is too rate-limited for a shared IP,
and derived values are revision-prone, so the agenda is labelled a schedule,
not results. CoinGecko has no economic calendar, so none is scraped; earnings
dates are likewise absent for want of a reliable official free source for
this catalog.

**Related news only.** Original CoinGecko `/news` headlines in the UI language
appear inside a token detail only when the coin id, token or name really
matches that token — 30-minute cache, https-only links, CoinGecko-hosted
images only, metadata labels only, no added sentiment, summary or prediction,
and an honest empty state when nothing matches. There is no news page and no
general crypto headlines.

## Owl AI

Type an asset, ticker or topic, or tap one of 18 suggested questions (beginner
how-to first). Answers are read directly from the current CoinGecko/TickerOwl
data — tokens (with pool activity), the live Solana catalog, agenda, thin
pools, gaps, drift and your watchlist — with the asset logo when one is
available, numbers, source, update time and an internal link. The page is
wired to `POST /api/ask`: it loads the relevant data first, sends a bounded
snapshot (no wallet address, mint, pool address or browser watchlist;
prediction and watchlist questions never reach a model), and labels each
answer by what actually happened — "Cloudflare AI answer from CoinGecko data"
only after a real model success, otherwise the deterministic card labelled
"not AI". When the server has Cloudflare Workers AI configured
(`CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_AI_TOKEN`, server-side only; model
`@cf/zai-org/glm-4.7-flash`, GLM-4.7-Flash, verified in Cloudflare's docs
2026-12-13), the endpoint sends the question, the UI language and a compact,
size-capped snapshot of the data already loaded — nothing else — under a
system prompt that allows only that snapshot, copies numbers exactly, names
CoinGecko as the source, and refuses predictions and advice. The token never
reaches the browser, questions are not logged or stored by TickerOwl, and the
endpoint is rate-limited per IP with a 7.5-second timeout (inside a
synchronous Netlify Function). Without that configuration, or on any upstream
failure, quota limit or timeout, the endpoint answers an honest 503 and Owl AI
falls back to its deterministic data rules (typed keyword matching, not
language understanding; see Limits) — never a fake AI reply and never an error
page.

**The host secrets are stored, but no real AI answer is claimed or proven
until an approved deployment is tested live; local tests used a controlled
mock upstream.** Until then the labelled data answer is the answer. An AI
answer would still be model output grounded by prompt, not a proof: the
numbers on the page itself remain the source of truth. Unknown topics and
prediction questions get an honest no-data answer. No prediction, signal or
advice.

## Two chart modes

**Area (default)** is the CoinGecko combined tokenized price
(`/rwas/{id}/market_chart`): 30m/1H/6H are timestamp slices of the same
5-minutely one-day response, plus 24H/7D/30D/90D/1Y/All, with a hairline price
grid, direction-coloured gradient, last-price line, expand toggle, crosshair
tooltip (price, change in range, rolling 24h volume), keyboard scrubbing and a
labelled low–today–high range for the active timeframe. Its
`tokenized_total_volumes` is a rolling 24-hour figure per timestamp (the
endpoint is documented as "price, market cap and 24hrs volume"), so it is
shown only as a labelled tooltip number, never as per-interval bars. There is
no underlying-share overlay, because that live spot series is not data we have.

**Candles** are real CoinGecko onchain OHLCV
(`/onchain/networks/solana/tokens/{address}/ohlcv/{timeframe}`, Analyst,
server-side only) from the token's most liquid pool — one Solana pool, not the
combined price, and the UI says it may differ from the main pool we score.
Intervals 1m/5m/15m/1H/4H/12H/1D (minute 1/5/15, hour 1/4/12, day 1, modest
per-interval limits), per-interval volume bars, OHLC + volume + change in the
header OHLCV readout (never a tooltip over the candles), hairline grid, last
price, high/low, expand, touch and keyboard scrubbing, per-interval server
cache. Intervals without swaps are skipped upstream and stay skipped; fewer
than eight real candles is an honest error, never filled in. Nothing is
invented for sparse intervals, there are no trader indicators or drawing
tools, and there is no zoom/pan.

Since-the-last-close drift uses the real CoinGecko history point nearest the
scheduled NYSE close.

## Architecture

- `lib.mjs` — framework-free assets, market-hours and verdict logic, reusable
  by another client.
- `catalog.mjs` — the lazy catalog candidates and their exact id/mint lookup.
- `api-core.mjs` — zero-dependency server-side API shared by the local server
  and the Netlify Function; per-surface in-memory caches (above), coalesced
  concurrent refreshes, a bounded lane for CoinGecko/GeckoTerminal calls,
  paced keyless requests, a cooldown after HTTP 429, in-memory last-good data
  labelled stale when reused, a soft time budget so a slow optional section
  returns its last good copy (named in `degraded`) instead of holding the
  verdict hostage, and the API key kept server-side.
- `server.mjs` — local Node server for the static UI plus that API.
- `netlify/functions/api.mjs` — hosted `/api/*` Function; it reads its secrets
  only from the host environment.
- `public/` — the consumer UI in English by default with a 12-language
  selector: the address/link check, daily check, watchlist and Wallet page,
  the seven score points one by one, lowest pool price and cheapest-to-dearest
  gap in dollars per token, an after-hours gap versus the reference, a NYSE
  open/close countdown from the scheduled calendar (New York times always
  labelled, local times with their zone), purchase-size pressure estimate with
  $100/$500/$1,000/$5,000/$25,000/$100,000 presets, a logarithmic
  $10–$100,000 quick slider and an uncapped custom amount (amounts outside the
  slider stay exact and are labelled; oversized orders warn that the pool
  cannot fill them near the shown price; labelled rough, not a quote),
  clickable pool rows linking to the official GeckoTerminal pool page, the
  searchable, filterable (all/stocks/ETFs/watchlist), sortable token table, a
  price header and stats rail, a flag-and-full-name language menu and a
  searchable currency menu, shareable links (`?view=&asset=&lang=&currency=`),
  a two-way currency ↔ token estimate, skeleton / error / stale states, refresh
  that keeps your asset and scroll position, prominent data age, a
  traffic-light summary above the fold on phones, and a Jupiter deep link
  beside the pool conclusion that preselects the token
  (`jup.ag/swap?sell=<USDC mint>&buy=<mint>`) — Jupiter may route through a
  different pool; a separate button fetches Jupiter's read-only route quote for
  a fixed US$100 check, timestamped and labelled not an order, and TickerOwl
  executes nothing. Phones get bottom navigation and list-style rows. Light,
  dark or system theme, persistent, with no wrong-theme flash.

**Focused surface and legacy server code.** The user-facing build intentionally
has no generic crypto, BTC/ETH/SOL context, market-cap or dominance overview,
Fear & Greed, FX or gold page, derivatives, general news, or coin detail; SOL
appears only as the network, a pool quote, a display unit and the wallet chain.
Some unreachable legacy server/client code and cached payload fields for those
removed surfaces remain near the deadline to avoid a risky endpoint/test
refactor: the UI does not link to them, old deep links return to Market, and
this README does not claim them as features.

Fourteen token logos are cached locally in `public/logos/` as unmodified
official images, so a slow image CDN cannot leave blanks for them; initials
remain the fallback everywhere. The first eight are the images returned by the
CoinGecko API; MSFTx, METAx, CRCLx, COINx and GLDx use the PNG named in each
mint's own on-chain Token-2022 metadata, hosted by the issuer at
`xstocks-metadata.backed.fi` (mint → metadata JSON → `image`, checked
2026-12-12; nothing was redrawn), and SLVx is cached locally too. The six
newest tokens have no local file: in Analyst mode they use the image
CoinGecko's RWA response returns, through the same-origin image proxy above,
and initials when that is absent (including public mode). Related-news photos
likewise come from the CoinGecko API. Company, token and CoinGecko marks remain
their owners' trademarks, shown unmodified only to identify the asset or the
data source. The brand mark is TickerOwl's own original owl on a deep-teal
squircle (mint shield-shaped owl, two large eyes, amber beak, a cream chart
line rising across the base), chosen by the owner from generated options and
shipped as clean PNG header, favicon and PWA 192/512/maskable icons, checked
small in light and dark themes. Layout patterns were studied across 12
top-tier platforms; identity, copy, order and the Owl Score are TickerOwl's
own. Inter is self-hosted (Google Fonts v21 latin + latin-ext + vietnamese
subsets, OFL 1.1 in `public/fonts/OFL.txt`) with tabular numbers; 简体中文,
日本語, 한국어, हिन्दी and ไทย render in the system font. No licence file is
included for the TickerOwl code itself.

## Limits

- **Not proven yet:** this build on the live URL (including cold start, the
  host badge and an old browser cache), a real Cloudflare AI answer, the
  Wallet on the deployed build (proven locally, above), the 2–4 final screenshots/GIF,
  the demo video, iOS/Safari, a real screen reader, field
  Lighthouse/INP, and real users. No users, traction, accuracy or savings are
  claimed anywhere.
- Regular New York hours plus scheduled NYSE holidays and 13:00 early closes
  for 2026–2028; unscheduled halts/closures and later years are not covered.
  The agenda is a schedule: no Actual/Forecast/Previous and no earnings dates
  (above).
- Curated 20 US stock/ETF tokens, and the Wallet page reads those 20 only.
  This is a monitor, so SLVx is included with a very-thin-pool badge and its
  real ~$3k main pool shown, not hidden; empty pools (IWMx/VOOx) and
  incoherent data (TQQQx pools around twice the reference) stay out, and VTIx
  (one ~$1.5k pool, one $25 swap, no second pool to disagree with) was left out
  on the 2026-12-12 evidence. The lazy catalog is checked a page at a time and
  a row whose pool or reference is not coherent is held back, not scored.
- An address outside the catalog gets no score and no scan, X posts are not
  fetched, and a token this catalog does not know is out of scope even if it
  is real.
- A stock token is not an ordinary share; issuer, rights and regional rules
  may differ. TickerOwl does not sell anything, and it describes current
  conditions only — it never predicts where a price will go.
- No live underlying-stock spot price anywhere (above), no chart overlay of
  the underlying, no zoom/pan on charts (expand and scrub only), no push
  notifications (pins and since-your-last-check are local to one browser), no
  account, no open-ended AI chat (Owl AI answers only from CoinGecko/TickerOwl
  data it loads for the question), and no offline mode: the manifest and icons
  exist, but there is no service worker.
- Keyless public mode is deliberately narrower: Solana pools from public
  GeckoTerminal (paced, so a cold load is slow), the light against a
  liquidity-weighted pool average, the agenda, and the read-only
  Jupiter/SEC complements (Wallet needs the Analyst key). References, venues, the lazy catalog, token
  charts and candles, related news, activity and display currencies need the
  server-side CoinGecko key; without it those surfaces are off or empty rather
  than faked, and prices stay USD. Old FX and coin deep links return to Market
  in both modes.
- Cold start: caches live in one warm server/Function instance, so a cold
  instance refetches upstream data (bounded and coalesced, with the soft budget
  above); a rate-limited upstream can mean labelled last-good data or missing
  optional sections, never invented numbers. A spam-heavy wallet can cost
  many CoinGecko pages (1,881 holdings observed); the read is bounded and
  uncached, so quota is a real operating cost.
- Translations: **ten of the twelve languages are not native-reviewed.** The
  strings added for the address/link check, PPI, the Wallet bound and the
  focused surface were checked in all 12 languages locally (presence and phone
  overflow), but full runtime key-for-key parity across every pack is not
  exported by the code, so no total key count or complete-parity claim is made
  here. Countdown units and Owl AI are localised in all 12 (suggestion chips
  carry an explicit intent, and the deterministic fallback matches tickers,
  asset names and per-language topic keywords). When the Cloudflare AI is
  configured it is asked to answer in the UI language; that is model output,
  not a reviewed translation, and when it is not configured or fails, a
  phrasing outside the fallback keywords still gets the honest no-match answer.
- The Jupiter quote button checks a fixed US$100 route; the size simulator
  itself is uncapped paper math, not a quote. SEC filings exist only where
  EDGAR has matching recent forms, and a thin or empty pool can leave a token
  unreadable — shown as such, not scored.

Sources: Long Tail Builder Kit (https://faint-thicket-5vqq.here.now/KIT.md),
CoinGecko RWA docs (https://docs.coingecko.com/reference/rwas-markets),
CoinGecko changelog (https://docs.coingecko.com/changelog?page=3).

## Deployment

`netlify.toml` defines the Netlify Free deployment: tests first, the static UI
plus shared `lib.mjs` in `dist/`, and one server-side Function behind `/api/*`.
`COINGECKO_API_KEY` is entered only in Netlify's environment-variable UI and is
never stored in Git or sent to the browser. (Netlify Free does not allow
narrowing the variable scope to Functions only; the value is still a
server-side secret and never reaches the client bundle.) The optional Owl AI
pair follows exactly the same rule. See `.env.example`. The API cache lives in
a warm Function instance, so a cold instance fetches upstream data again. The
public address is https://bell-weather.netlify.app/ (Netlify Free, no card,
earlier working-name slug); the Jupiter deep link was clicked in a real browser
on 2026-12-12 and landed with USDC → TSLAx preselected. **Before submission
this exact build must be deployed there and checked live, the 2–4
screenshots/GIF captured from it, the public repo synced to it, and the
≤3-minute demo video recorded — none of that is claimed here yet.** See
`DEPLOY.md`. `render.yaml` remains only as an alternative Node-host
configuration.
