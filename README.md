# TickerOwl — check a Solana stock or ETF token before you buy, then keep watching it

**Live app:** https://tickerowl.netlify.app/ · **Repo:** https://github.com/zeroxfive05/tickerowl

Started on 12 December 2026 and built during the hackathon for one track only — Consumer
Apps with CoinGecko Data — with AI coding tools assisting and a human owner, Zerofive05.

The live deployment is Netlify, REST only (no streaming connection, and not fully real-time): the static UI plus one server-side Function.
**Powered by Netlify.** The local Node server runs the same REST API. There is no second
public host or data path.

Stock and ETF tokens keep trading on Solana while the US market sleeps. TickerOwl is built for
one person: someone about to buy a Solana stock or ETF token — often while the US market is
closed — who cannot tell from a price and a swap button whether the pool is thin, far from its
reference, or out of step with the other Solana pools. That is a narrow market on purpose.
There is no generic crypto market, trading page or general news; the whole product is that one
decision, done in plain language.

![TickerOwl Today page with a real TSLAx verdict](screenshots/tickerowl-today-verdict.png)

*Today on the deployed app, 16 December 2026: TSLAx, Calm 7/7 in that reading.*

On 14 December 2026, Solana tokenized-stock holdings reached a record 2.33 million wallet addresses—not 2.33 million people, because one person can control many wallets—according to [figures reported by SolanaFloor (via Mempool Brief)](https://mempoolbrief.com/articles/solana-tokenized-equity-holders-hit-record-2-33-million), so a first-time buyer increasingly needs a plain check before swapping.

## The action loop

1. Paste what you were given — a name, a ticker, an exact Solana token address, or a Jupiter,
   GeckoTerminal or Solscan link containing one.
2. Get one plain answer — **Calm, Choppy, or better to wait** — with the seven open checks
   behind it.
3. Use **Try an amount** to open the one simulator for that token and test your amount in that pool, and check a read-only Jupiter route for your amount (rounded to whole dollars, US$10–100,000).
4. Keep watching it — watchlist, since your last check, pins — or continue to
   Jupiter with the token preselected. No account, no wallet connection, and no trade is
   executed here.

That last step is a trust choice, not a missing button: a pre-swap check should not ask for a
wallet before it has earned trust. TickerOwl gives the decision, the amount test, a prefilled
Jupiter handoff and a way to keep watching the token. It is a conditions check, not a forecast
or investment advice.

- **CoinGecko moves the verdict.** CoinGecko data is the product, not decoration. The RWA
  reference and the Solana pools move the verdict; charts, pool activity, related
  headlines and display-currency conversion support the decision and never change the score.
- **Fresh where the decision is, labelled where it is not.** Opening or refreshing a token
  re-reads that token's Solana pools, CoinGecko comparison and venue median on demand, over
  REST, with the key kept on the server. Between checks the reading stays as it was, with
  its clock on screen; the market list has a labelled 120-second poll when the tab is visible and online, and that poll can trigger a fresh, clock-labelled check of the token on screen. It is not a stream. The comparison is the labelled REST RWA aggregate (see Freshness below), and neither side is the actual share
  price.
- **Solana is real.** Twenty curated xStocks mints plus a lazy catalog of 70 audit-screened
  candidates, the exact address someone sent you as the thing being checked, and read-only
  Jupiter and wallet steps.
- **Honest about the reference.** The comparison price is CoinGecko's all-issuer RWA
  aggregate for the underlying, a labelled REST reading with its own clock —
  never the token's own combined coin price, and never the current US share price. No
  users, traction, accuracy or savings are claimed — none are measured.

**Start with what you were given.** A match opens a confirmed card: the token, its verdict, the
Owl Score, price versus reference, liquidity, the US session, and the source and time. An
address the catalog does not know gets no score and no scan, a malformed or ambiguous pool
address is refused in plain words, and a link without an address asks for the address itself
instead of guessing.

The Owl Score is 0–7, whose seven checks are shown one by one with pass/fail, grouped around
four questions: how far the price is from its reference, how deep the main pool is, whether
the Solana pools agree, and whether the regular US session is open. Nothing is a black box,
and the data age is on screen. Three guards keep thin data from scoring itself: pool
agreement and the lowest/highest pool price use only pools holding at least US$10,000 or
25% of the main pool, so a dust pool cannot set the spread; fewer than two comparable pools earn no
agreement points (at most 5/7, never Calm); and with no external CoinGecko reference the
pool-weighted deviation is still shown and labelled, but the price checks do not pass. A
main pool more than 15% from the reference is held back as incoherent, core tokens
included, rather than given a light.

**Test your amount.** A size-pressure simulator shows what your amount does in that one pool,
the size up to which pressure stays light, and a read-only Jupiter route check for your
amount, rounded to whole dollars between US$10 and US$100,000 — labelled a rough estimate,
not a quote. The token amount shown is your money at the pool's current price, before that
pressure, fees or routing; the pressure figure beside it is the warning, not an adjustment
already applied. The simulator amount itself is uncapped.

**Stock/ETF tokens only.** A 20-token curated core, plus a lazy catalog of 70 audit-screened
candidates checked one page at a time; thin pools are labelled and incoherent rows held back,
so the number shown moves with the data (see Limits).

**For a first-timer.** A beginner guide (pick a stock, read the light, open the seven checks;
reopenable from Learn), 12 languages, display-currency conversion in Analyst mode,
System/Light/Dark themes (header menu on desktop, app menu on phone), phone bottom navigation, and shareable URLs. The interface is in
English by default, with 11 more languages in the selector. Core strings — verdicts, reasons,
errors, disclaimer, attribution — are translated, not just the headline, but the translations are not
native-reviewed as a set and no complete key-for-key parity is claimed (Limits).

## Freshness, honestly

The token side and the comparison side do not move at the same speed, so the screen shows
both clocks instead of one "live" label. Measurements below are from 2026-12-15 with the US
market open; they are what was observed then, not a service guarantee.

| Surface | How fresh it is in this code |
|---|---|
| Selected token, opened or refreshed | `GET /api/check` re-reads that one token's Solana pools and its CoinGecko comparison in parallel, then its venue tickers for the median price elsewhere, and recomputes the verdict from that reading. The result is not cached, not put on a CDN and sent `no-store`, so a successful check replaces the 30-minute depth copy of the median. CoinGecko itself may serve a comparison copy up to 30 seconds old, so this is on demand, not cacheless in the absolute sense. If the tickers call fails, the previous median stays with its label and the verdict does not blank. The client reuses a check for 15 seconds and stays quiet for 30 seconds after an error, so reopening inside that window may not make a new call |
| Money in the pools (reserves) | From the same on-demand REST check as the pool prices, labelled with that check's clock |
| Comparison, every token | The REST all-issuer RWA aggregate for the underlying, labelled with its own timestamp; that timestamp was already 81–99 seconds old when it arrived in our measurements, so it can lag a minute or two behind the pools. It is deliberately not the token's own combined coin price (main pool included), because scoring against that would shrink the deviation and quietly change what the reference means. TickerOwl has no licensed live US share-price feed, so it does not pretend to have one |
| Jupiter route check | Fetched when you ask, for your amount; not cached |
| Lists and the rest | Slower on purpose: the market list polls every 120 seconds, list depth and the 30-day chart 30 minutes, charts 5 minutes to 6 hours by range, pool activity 5 minutes, headlines 30 minutes, SEC filings 6 hours, display-currency rates 15 minutes. The catalog is checked one page at a time. Also: list snapshot 60 seconds, reference 30 seconds, catalog pools 60 seconds, catalog artwork 6 hours; CoinGecko stale copies are bounded under 24 hours |

When a check lands, the verdict and the main-pool-versus-median figure are recomputed
with the same open rules, and per metric the newer reading wins, so a late answer never
walks a number backwards. The freshness line under the verdict says which clock is
which, in all 12 interface languages. If a refresh fails, the previous reading stays
with its original time; it is never dressed up as new.

Not claimed anywhere in TickerOwl: a live underlying-share price, a one-second tick, or a
streamed selected-token price. The labelled 120-second poll above can trigger a fresh check.

## Run it

Requires Node 20.12+ (for `process.loadEnvFile`); `netlify.toml` pins Node 22 for the hosted
build. No dependencies and no
install step.

```bash
git clone https://github.com/zeroxfive05/tickerowl.git
cd tickerowl
cp .env.example .env   # optional; add COINGECKO_API_KEY for Analyst mode
npm test
npm start              # http://localhost:4173
```

`.env.example` contains no secrets: an empty `COINGECKO_API_KEY=`, `PORT=4173`
(change it if 4173 is taken), and the optional Owl Assistant pair `CLOUDFLARE_ACCOUNT_ID` /
`CLOUDFLARE_AI_TOKEN` plus an optional `CLOUDFLARE_AI_MODEL` override. Check `GET /api/health`
— it answers `{"ok":true,"mode":"analyst"}` when any key value is present (health does not prove the key really has Analyst access) and `"mode":"public"` without. Without
a key the server uses the public GeckoTerminal API, the UI labels itself **public data mode**,
and the CoinGecko-key surfaces are off (see Limits). With a CoinGecko Analyst key it uses the Analyst
endpoints; a Demo key is not enough for those surfaces. Keys are read only server-side (`server.mjs` locally, the Netlify Function when
hosted) from the environment; they are never sent to the browser or committed. Locally the
server loads a gitignored `.env` beside `server.mjs`; on a host, set the variables in the
host's environment settings instead. An existing environment value always wins. Leaving
Cloudflare unset is supported: `/api/ask` returns 503 and the deterministic data answers carry
the page.

The same REST code runs both ways. `npm start` (`server.mjs`) is a local Node server for
development; the Netlify Function in `netlify/functions/api.mjs` is the hosted deployment.
Both answer the same `/api/*` REST routes and every token check is the on-demand REST
reading. The CoinGecko key is never sent to a browser, put in a URL or query string, or
included in any API response, in either mode.

## Screenshots

Captured from the deployed app on 16 December 2026, in English, USD and the light theme.
Prices and verdicts move; these are the readings on screen at capture time, not current prices.

![Why the verdict landed: the seven open checks and the four prices](screenshots/tickerowl-why-seven-checks.png)

*Why this light: all seven points for TSLAx, then the four prices in order.*

![The amount simulator with its rough-estimate label](screenshots/tickerowl-simulator.png)

*Try an amount: US$500 typed into the simulator, labelled a rough estimate, not an offered price.*

![TickerOwl on a phone, with bottom navigation and the Netlify badge](screenshots/tickerowl-mobile.png)

*Phone view: the same TSLAx verdict, bottom navigation and the Netlify host badge.*

## Why open it again tomorrow?

- **Today's session briefing** — whether the regular US session is open, New York time, the
  next scheduled open/close, and breadth across the readable tokens in the 20-token core,
  shown as readable/total rather than presenting a partial reading as the catalog size, with
  a gap map of the readable core tokens only (tiles can be fewer than 20 when a core token has no readable summary or external reference).
- **Since your last check** (on the Watch page, not Today) — the browser locally saves
  each asset's verdict, score and
  main-pool USD price. A comparison is shown only after at least four hours, so auto-refresh
  cannot manufacture a daily change; then the fresh reading becomes the next baseline. The card stays compact: total + light counts and only the three most important
  changes (light change first, then score, then price move), with the rest as a +N count;
  the full watchlist is listed on the same page. It
  follows the watchlist or, when the watchlist is empty, example tokens labelled as examples
  on screen (TSLAx · SPYx · NVDAx) — never presented as your watchlist. Nothing is sent to a
  server.
- **Pinned tokens** — pin an asset and it stays on Watch with its current verdict and
  score. This is explicitly a local reminder, not a push notification.

**Wallet (read-only, 20 core tokens only)** — paste a public Solana address; no connect, no
signature, nothing stored. It shows which of the 20 core tokens are there, paper value versus
a rough exit from the main pool, and says plainly that the extended catalog is not checked. An
empty result means "none of these 20", not "nothing at all".

## How CoinGecko API is used

The RWA reference and the Solana pools move the verdict; charts, pool activity, related headlines and display-currency conversion
support the decision and never change the score. Freshness per surface is in the Freshness
section above; the short version is that the selected token — pools, comparison and median
— is re-read on demand over REST, and the comparison is the REST RWA aggregate, whose
clock is always on screen. Every CoinGecko call below is a REST request made when a
surface needs it; there is no second data path.

| Endpoint | Mode in this build | Use in TickerOwl |
|---|---|---|
| `GET /rwas/markets?asset_type=stock\|etf` | Server key | Aggregated tokenized reference price, 24h range/volume and 7-day sparkline for the 20 curated symbols, and the same reference, artwork and fresh check for catalog tokens (no market-cap surface is shown) |
| `GET /rwas/{id}/tickers` | Analyst key | "Solana vs. everywhere else": median price across live venues/chains after removing CoinGecko-flagged anomalies, stale rows and broken pairs. Read on demand for the token you open, with no result cache; the lists keep a slower depth copy |
| `GET /rwas/{id}/market_chart?days=1\|7\|30\|90\|365\|max` | Analyst key | Aggregated token chart; the 30-day core chart rides the 30-minute depth snapshot and other ranges are fetched one asset/range at a time and cached; shorter real histories are labelled with their start date, never stretched |
| `GET /exchange_rates` + `GET /simple/price` | Analyst | Display-currency conversion only, cached 15 minutes. All scoring stays USD; there is no FX page |
| `GET /onchain/networks/solana/tokens/{address}/pools?include=dex&page=1` | Server key | Solana pools per mint: price, reserves, 24h volume/change, DEX names; up to the 8 deepest base-token pools with at least US$1,000 reserve, with the counts shown stated |
| `GET /onchain/networks/solana/pools/{pool}/trades` + `GET /onchain/networks/solana/tokens/{address}/info` + `.../holders_chart` | Analyst | Lazy pool activity per stock/ETF token: last main-pool swap, swaps in 24h, holders (`holders_chart?days=30`; token info also supplies decimals for the Jupiter check); context, not a signal |
| `GET /news?language=...` (+ `coin_id=solana`) | Analyst | Original CoinGecko headlines, only inside a token detail when the id, token or name really matches. There is no general-news page |
| `GET /onchain/wallets/{address}/balances` | Analyst | Read-only public-address check for the 20 core mints, paged under a per-page rate budget — over budget is an honest 429, never a partial wallet — never cached or stored; no connect, no signature |
| Public fallback: `GET https://api.geckoterminal.com/api/v2/networks/solana/tokens/{mint}/pools?include=dex&page=1` | Keyless, rate-limited | Same onchain pool fields before an Analyst key exists |

`GET /api/check` is TickerOwl's own route, not a CoinGecko endpoint. With a key it makes
the calls the decision needs for that one token — its Solana pools and its RWA comparison in
parallel, then its venue tickers for the median — coalesces identical in-flight checks,
rate-limits per address, and caches no result. A tickers failure leaves the labelled median
copy instead of blanking the verdict; keyless, it reads the public pools only. The 30-day
chart, headlines and SEC filings are not refetched here and keep their own times.

The address/link check uses the known catalog; it is not a scanner: a pasted address is matched against
the core and lazy catalog the app already knows, an unknown address makes **no upstream
call**, and a lazy match loads that one token's catalog reading.

Official non-CoinGecko complements, never the core and never a substitute price: Jupiter's
keyless lite quote API (`lite-api.jup.ag/swap/v1/quote`, read-only route check for your
simulator amount rounded to whole dollars between US$10 and US$100,000, fetched on each
check with only identical in-flight clicks coalesced, no transaction), SEC EDGAR submissions (`data.sec.gov`, curated CIKs,
6-hour cache), and the official Fed/BLS/NYSE agenda dates in code. CoinGecko artwork is served
same-origin through a narrow `/api/img` proxy limited to the two image hosts the API returns.

**Display currency is conversion only.** Two cached CoinGecko calls (`/exchange_rates` and
`/simple/price`) let a person see a token
price in a unit they think in. It opens no crypto, FX or gold page — the units are display units only — adds no market context,
and never changes a score; internal math stays USD.

**Honesty constraint found in the docs:** CoinGecko states `tokenized_market_data` is the
aggregated onchain tokenized market, *not* the underlying asset's spot market. **The reference
price is therefore an aggregated tokenized price, never a live underlying-stock spot price**,
and TickerOwl never claims one. It compares the main Solana pool with (a) the CoinGecko
aggregated tokenized price in Analyst mode, or (b) a liquidity-weighted Solana pool average in
public mode, and labels which one is on screen.

Scores and labels are computed by TickerOwl from transparent rules in `lib.mjs` (price
distance, liquidity depth, cross-pool spread, regular US market hours). They are not CoinGecko
fields and not investment advice. One server snapshot feeds the lists, and the same shared
rules score the on-demand token check — always against the REST
reference — so a surface never
invents its own score; the selected token can simply be newer than the list behind it, and
its clocks say so. Slower surfaces are cached per surface; clocks are shown on the main decision surfaces, stale headline, chart, History, holders and last-swap copies carry an explicit saved or last-good label (see Limits), and a
slow optional section is named in `degraded`, never silently empty or invented.

**Powered by Coingecko. On-chain data powered by GeckoTerminal. Powered by Netlify.**
Those are the footer words in the app, with the CoinGecko API, GeckoTerminal and Netlify logos
in light and dark themes, hyperlinked to their owners; Netlify's own host badge is also
shown as served. CoinGecko data panels on Today, Market and the token detail carry their own "Powered by Coingecko" line, the footer carries the attribution above, and Owl Assistant data answers carry a source line; this is not a claim that every surface or derived number has its own attribution line. Main decision surfaces carry their source and update time; stale headline, chart,
History, holders and last-swap copies are labelled as saved or last-good data (see Limits).
Attribution is not endorsement: TickerOwl is not a CoinGecko or GeckoTerminal partner, and
its scores and labels are its own.

## How Solana is used

The pool numbers in the verdict come from Solana onchain DEX pools for 20 real xStocks token
mints — 16 stocks (TSLAx, AAPLx, NVDAx, GOOGLx, AMZNx, MSTRx, MSFTx, METAx, CRCLx, COINx,
SPCXx, GMEx, HOODx, MCDx, AVGOx, PLTRx) and 4 ETFs (SPYx, QQQx, SLVx, GLDx), US stocks/ETFs
only so the New York session check stays truthful — filtered so the asset is the pool's base
token. The lazy catalog beyond that core is the same onchain reading, not a second data
source: each of its 70 candidates carries its real Solana mint, and only the page actually
requested is checked. A catalog row gets a light only when an eligible pool was proven in that catalog reading for its mint and the price is coherent with that reference; otherwise it is held back
with the reason, and a dated audit reserve is never presented as live liquidity.

Solana is also how a person arrives: an exact mint address, or a Jupiter, GeckoTerminal or
Solscan link containing one, is matched to the catalog — the address someone sent you is the
thing being checked, not a name that could be a copy. The app shows the mint address, main
pool, competing pools and DEXes, reserves and 24h volume, plus pool activity in Analyst mode, links each
pool to its official GeckoTerminal page, preselects the mint in a Jupiter deep link, can
request Jupiter's read-only route check for your rounded amount (US$10–100,000), and can read a pasted public
address's balances for the 20 core mints from CoinGecko. No wallet connection, signature,
transaction, or spend is required — or possible — in TickerOwl. No Solana RPC is used.

## The rest of the app

- **Market** — one search across the 20-token core and the lazy catalog, all/stocks/ETFs and
  verdict filters, sort, 7-day CoinGecko sparklines; the catalog is checked one page at a
  time, thin tokens labelled, and recently viewed tokens sit below. The watchlist lives on
  Watch, not as a second door here.
- **Token detail** — one full page with tabs in order (History appears only when the chart has at least two points, so there can be five tabs instead of six): **Summary** (verdict, seven checks,
  the four prices, plain Area chart), **Simulator** (the one amount simulator and read-only
  Jupiter route check), **Pools** (every pool used shown at once on desktop; up to five on phone, with a Show control only when there are more), **News** (related CoinGecko headlines only when they really match, never
  a claimed cause, and an honest empty state when none do), **Info** (token info and SEC
  filings where they exist), and **History** when present (shown directly, not behind a tap), followed by
  a four-question FAQ accordion. The Jupiter deep link that preselects the token is in Summary.
- **Watch and Wallet** — starred tokens, since your last check and pins, saved only
  in this browser; the Wallet page is the read-only public-address check for the 20 core
  tokens.
- **Owl Assistant, Agenda and Learn** — questions on stocks, ETFs, stock tokens, pools and the app, official
  Fed/BLS/NYSE dates only, and the seven open rules, a plain-words glossary, sources, limits
  and local-only privacy.

Rejected on purpose: Buy/trading, accounts, ads, community, ungrounded AI chat, yield,
liquidations, airdrops, invented sentiment, predictions and generic market surfaces.

**Agenda** — official Fed/BLS/NYSE dates only (FOMC, CPI, Employment, PPI, holidays, early
closes), in New York and local time, with a countdown. A schedule, not results: no
Actual/Forecast/Previous or earnings, because TickerOwl has no licensed results feed. Related
news is CoinGecko `/news` inside a token detail only when it really matches; no news page.

**Charts.** One plain area chart: range buttons, a compact readout of the point
you inspect — no indicators, drawing tools or zoom/pan. Volume is
rolling 24-hour, never per-interval bars.

## Owl Assistant

Suggested questions are only examples, beginner how-to first.
Owl Assistant covers the current TickerOwl data and general concepts about stocks, ETFs, stock tokens,
pools, liquidity, the US exchange and its hours, and TickerOwl features; "how do I buy
stocks?" gets the regulated-broker route versus the Solana-token route, with general safe
steps and no recommendation. Off-topic questions get one short refusal. Every answer is
labelled; data answers carry source and time, while refusals and concept answers may not.
Answers can open the relevant TickerOwl page. It does not buy or sell, predict, or advise,
and it is not a general assistant.

The public name is Owl Assistant, not an AI claim. Deterministic TickerOwl data and help rules answer the suggested questions and are labelled
as not AI. When configured server-side, `POST /api/ask` may send a
question, the UI language and a compact, size-capped server-built snapshot — no wallet
address, mint, pool address or browser watchlist, and prediction and watchlist questions
never reach a model — under a prompt that answers in-scope concepts, allows numbers only
from that server data, refuses off-topic briefly, and refuses predictions and advice.
The only model provider is Cloudflare Workers AI; no Netlify AI Gateway is used. The
`/api/ask` Function itself is ordinary Netlify compute. A Cloudflare AI label appears
only after a real model success; without that configuration, or
on any upstream failure, the endpoint answers an honest 503 and the local data and concept
answers carry the page — never a fake AI reply. The prompt is not the only gate: a model
answer whose numbers are not in that server data or the question (apart from small integers, fixed UI constants such as 20/70/120, and rounding or compaction), or that contains a plain
prediction or advice phrase, is refused and the labelled local answer is used instead, so
the model may fall back more often than a prompt alone would. Owl Assistant reads the
server list snapshot, not the selected token's on-demand check, and its source line carries
that snapshot's time, which can be older when a surface is degraded. A real Cloudflare
Workers AI answer was observed on the deployed build on 15 December 2026. An AI answer would still be model output checked
against the server data, not a proof: the numbers on the page itself remain the source of truth.

## Architecture

- `lib.mjs` — framework-free assets, market-hours and verdict logic.
- `catalog.mjs` — the lazy catalog candidates and exact id/mint lookup.
- `api-core.mjs` — zero-dependency server-side API shared by the local server and the Netlify
  Function; per-surface in-memory caches, coalesced refreshes, a cooldown after HTTP 429,
  labelled last-good data, a soft time budget for optional sections, and the API key kept
  server-side.
- `ask-core.mjs` — Owl Assistant answer rules and the optional Cloudflare explanation call.
- `server.mjs` and `netlify/functions/api.mjs` — the local Node server and the hosted
  `/api/*` Function, both REST only, reading secrets only from the server environment (a gitignored `.env` locally, host variables when deployed).
- `test/` — Node test suite (`npm test`), no network or key required; 233/233 passed in the hosted build of the current live code (commit `a3234e3`).
- `public/` — the framework-free consumer UI: address check, verdict and seven checks,
  simulator, pools, watchlist, Wallet, Owl Assistant, agenda and Learn; phone bottom navigation,
  light/dark/system, shareable URLs.

Some code from removed generic surfaces remains in both the server and the client bundle;
production disables the legacy routes (the old search/coin/FX endpoints return 404, overview is null and context carries only display-currency gold/FX data when present, with no generic surface using it, old coin/FX deep links return to Market, and lists are recent-only), the
UI does not link to it, and none of it is claimed as a feature. Token/source
marks remain their owners' trademarks, shown only for identification. Inter is self-hosted (OFL 1.1); some scripts use the system font.

## Limits

- No live underlying-stock spot price anywhere, and no live reference either: the reference
  is CoinGecko's all-issuer RWA aggregate (above), a labelled REST reading that can lag a
  minute or two, and a small gap is not proof of a bargain. Pool prices and reserves are
  the on-demand REST check, the lists and charts are readings with their times on screen,
  and the selected token is not streamed (the labelled 120-second market poll can trigger a fresh check). Conditions only — never a forecast, signal or
  advice, and a stock token is not an ordinary share; issuer, rights and regional rules
  may differ.
- A 20-token curated core plus 70 lazy-catalog candidates (90 tokens in all; audit
  snapshot dated 2026-12-12, its reserves never shown as live liquidity). A catalog row
  gets a light only when an eligible pool was proven in that reading for its mint and the price is
  coherent with the reference; otherwise it is held back with the reason, so the number
  shown moves with the data. Tokens CoinGecko has no artwork for are not listed at all.
  The Wallet page reads the 20 core tokens only. A pre-buy check should not hide the hard cases, so SLVx stays in with a
  very-thin-pool badge; its main pool was about US$3,000 in the 12 December 2026 audit reading, and the live figure moves.
- An address outside the catalog gets no score and no scan, even if it is real. Addresses are
  validated as 32-byte base58, case-sensitive. X posts are not fetched, so a link without an address asks for the address itself.
- Dividend multipliers are not corrected. One raw xStocks token can represent more than
  one share after dividends (MCDx was measured at 1.026136 on 13 December 2026), so dividend payers can sit
  systematically above the all-issuer aggregate and be scored down for it; that gap alone
  is not proof a token is expensive, and no per-token multiplier correction is claimed
  because the aggregate's raw/scaled unit is not proven per token. Pool totals and volume
  cover up to the 8 deepest eligible pools on the first upstream page, not every pool that
  exists. Rate limits are per warm instance, not a global quota.
- The simulator is uncapped paper math in one pool, before fees, not a quote, and its token
  amount is at the current pool price before pressure (above); the Jupiter
  button checks a route for that simulator amount rounded to whole dollars and clamped to
  US$10–100,000, and Jupiter may split a swap across pools. SEC filings exist only where EDGAR has matching recent forms.
- Regular New York hours plus scheduled NYSE holidays and 13:00 early closes for 2026–2028;
  unscheduled halts and later years are not covered. The agenda is a schedule, with no results
  or earnings dates.
- Twelve languages: English, Bahasa Indonesia, Español, Português, Tiếng Việt, 简体中文, 日本語, 한국어,
  हिन्दी, Français, Türkçe and ไทย. **The translations are not native-reviewed as a set**, and no
  complete key-for-key parity is claimed. iOS/Safari and a real screen reader are not proven
  yet, and no native app is claimed.
- Owl Assistant answers current-data questions only from TickerOwl server data and general in-scope
  concepts without remembered numbers, and labels every answer; a model label appears only after a real model success, so the product name makes no AI claim. No push notifications, no account,
  and no offline mode.
- Slower data is cached per surface in one warm server/Function instance — the selected-token check, its median and the Jupiter route check are not cached — so
  a cold instance refetches upstream data and a rate-limited upstream can mean labelled
  last-good data or missing optional sections, never invented numbers. Keyless public mode is
  narrower: Solana pools from public GeckoTerminal, the labelled liquidity-weighted pool average shown without price-check points, the agenda and the read-only Jupiter/SEC complements; references, venues, live
  catalog checks (catalog identity and search still answer without a key, without scores),
  charts, related news, activity, display currencies and Wallet need the
  server-side CoinGecko key, and prices stay USD without it.
- Stale copies are bounded under 24 hours. A stale headline, chart or History copy is labelled as saved data, and stale holders and last-swap lines are marked last-good; the snapshot clock describes when that snapshot was made, and individual rows in it can be older. Dates and clocks that are shown should be read literally; no separate stale label is claimed for every derived number.
- Checked live on 16 December 2026: the deployed app's core flow on desktop and phone,
  panel and footer attribution and host badge, a real Jupiter route check, and a real Cloudflare model
  answer; a filled public-address wallet reading was checked on the deployed app on 15 December 2026. Not claimed: every one of the 90 tokens on the final build
  live, iOS/Safari, a real screen reader, or real users. No users, traction, accuracy or
  savings are claimed — none are measured.

Sources: Long Tail Builder Kit (https://faint-thicket-5vqq.here.now/KIT.md), CoinGecko RWA
docs (https://docs.coingecko.com/reference/rwas-markets), CoinGecko changelog
(https://docs.coingecko.com/changelog).

<details><summary>Wallet proof and bounds</summary>

The server reads `/onchain/wallets/{address}/balances` (`networks=solana`,
`token_type=non_native`, the documented `per_page=100` maximum, no value/reserve minimum that
could drop a thin core token), pages until `total_holdings` is exhausted, and keeps only the
20 core tokens by exact mint address. A wallet past 10,000 non-native holdings is refused
plainly rather than returned partial; the address is never stored or cached, and invalid
addresses are refused before any upstream call. Paper value is shown versus a rough
constant-product exit from the main pool alone, before fees — explicitly not a quote. xStocks
carry a Token-2022 Scaled UI Amount multiplier; CoinGecko's `balance` equalled raw tokens for
every core row checked on 2026-12-14, so the page names that basis and values the raw tokens
the pool price is per. Proven locally against live CoinGecko data on 2026-12-14: a public top
holder returned all 20 core mints, an unused address returned zero, and a 422-row filtered
read paged to the end with no duplicates. A filled public-address reading was also checked on the deployed app on 15 December 2026.

</details>

## AI disclosure

Zerofive05 is the real person who owns this entry and is responsible for it. AI tools
assisted with coding, auditing and documentation. Owl Assistant inside the app is separate
from this: its answers are labelled one by one, a model label appears only after a real
model success.

## Deployment

The live app is https://tickerowl.netlify.app/, **Powered by Netlify**. `netlify.toml`
defines the deployment: tests first, the static UI plus shared `lib.mjs` in `dist/`, and one
server-side Function behind `/api/*`, REST only. `server.mjs` is the same REST code for local
runs, not a second public host. Secrets are entered only in the host's environment-variable
UI and never stored in Git or sent to the browser. See `DEPLOY.md`.
