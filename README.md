# TickerOwl — check a Solana stock or ETF token before you buy, then keep watching it

**Repo:** https://github.com/zeroxfive05/bell-weather · **Build:** 20261215w

Built in December 2026 for Long Tail Consumer Apps only, with AI coding tools assisting and a
human owner. This is an interim README for the code commit: no live deployment of this
build, screenshots or demo video are claimed here yet.

Stock and ETF tokens keep trading on Solana while the US market sleeps. TickerOwl is built for
one person: someone about to buy a Solana stock or ETF token — often while the US market is
closed — who cannot tell from a price and a swap button whether the pool is thin, far from its
reference, or out of step with the other Solana pools. That is a narrow market on purpose.
There is no generic crypto market, trading page or general news; the whole product is that one
decision, done in plain language.

On 14 December 2026, Solana tokenized-stock holdings reached a record 2.33 million wallet addresses—not 2.33 million people, because one person can control many wallets—according to [figures reported by SolanaFloor (via Mempool Brief)](https://mempoolbrief.com/articles/solana-tokenized-equity-holders-hit-record-2-33-million), so a first-time buyer increasingly needs a plain check before swapping.

## The action loop

1. Paste what you were given — a name, a ticker, an exact Solana token address, or a Jupiter,
   GeckoTerminal or Solscan link containing one.
2. Get one plain answer — **Calm, Choppy, or better to wait** — with the seven transparent checks
   behind it.
3. Test your amount in that pool, and check a read-only Jupiter route for your amount (rounded to whole dollars, US$10–100,000).
4. Keep watching it — watchlist, since your last check, pin until Calm — or continue to
   Jupiter with the token preselected. No account, no wallet connection, and no trade is
   executed here.

The Jupiter route check, Wallet, a model answer and attribution rendering are in this code but not yet proved on the final live build; the Limits below govern. That last step is a trust choice, not a missing button: a pre-swap check should not ask for a
wallet before it has earned trust. TickerOwl gives the decision, the amount test, a prefilled
Jupiter handoff and a way to keep watching the token. It is a conditions check, not a forecast
or investment advice.

- **CoinGecko moves the verdict.** CoinGecko data is the product, not decoration. The RWA
  reference and the Solana pools move the verdict; charts, pool activity, related
  headlines and display-currency conversion support the decision and never change the score.
- **Re-read where the decision is, labelled where it lags.** Opening or refreshing a token
  re-reads up to the 8 deepest eligible Solana pools of that token, its CoinGecko
  comparison and its venue tickers on demand over REST. That reading is not a stream or a
  guaranteed one-second tick. The comparison stays the labelled REST RWA aggregate,
  because the token's own combined coin price is a different definition (see Freshness
  below), and neither is the actual share price.
- **Solana is real.** Twenty curated xStocks mints plus a lazy catalog of 83 audit-screened
  candidates, the exact address someone sent you as the thing being checked, and read-only
  Jupiter and wallet steps.
- **Honest about the reference.** The comparison price is CoinGecko's all-issuer RWA
  aggregate for the underlying, a labelled REST reading with its own clock —
  never the token's own combined coin price, and never the current US share price. No
  users, traction, accuracy or savings are claimed — none are measured.

**Start with what you were given.** A match opens a confirmed card: the token, its light, the
Owl Score, price versus reference, liquidity, the US session, and the source and time. An
address the catalog does not know gets no score and no scan, a malformed or ambiguous pool
address is refused in plain words, and a link without an address asks for the address itself
instead of guessing.

The Owl Score is 0–7, whose seven checks are shown one by one with pass/fail, grouped around
four questions: how far the price is from its reference, how deep the main pool is, whether
the Solana pools agree, and whether the regular US session is open. Nothing is a black box, and the pool/check and comparison clocks are on
screen; TickerOwl does not print a computed delay. Two of the seven points depend on the
delayed comparison — within 1% and within 0.35% — and a main pool more than 15% from it is
held back as incoherent. The other five points cover pool money, agreement between Solana
pools and whether the regular US session is open. Because the comparison can be minutes
old, those two price points can change the verdict; how often its lag crosses the narrow
0.35% line in a volatile session has not been measured, so no accuracy figure is claimed. Three guards keep thin data from scoring itself: pool
agreement and the lowest/highest pool price use only pools holding at least US$10,000 or
25% of the main pool, so a dust pool cannot set the spread; a single usable pool earns no
agreement points (at most 5/7, never Calm); and with no external CoinGecko reference the
pool-weighted deviation is still shown and labelled, but the price checks do not pass. A
main pool more than 15% from the reference is held back as incoherent, core tokens
included, rather than given a light.

**Test your amount.** A size-pressure simulator shows what your amount does in that one pool,
the size up to which pressure stays light, and a read-only Jupiter route check for your
amount, rounded to whole dollars between US$10 and US$100,000 — labelled a rough estimate,
not a quote. The token amount shown is your money at the pool price in that reading, before that
pressure, fees or routing; the pressure figure beside it is the warning, not an adjustment
already applied. The simulator amount itself is uncapped.

**Stock/ETF tokens only.** A 20-token curated core, plus a lazy catalog of 83 audit-screened
candidates checked one page at a time; thin pools are labelled and incoherent rows held back,
so the number shown moves with the data (dated reading in Limits).

**For a first-timer.** A beginner guide (pick a stock, read the light, see the seven transparent checks;
reopenable from Learn), 12 languages, display-currency conversion in Analyst mode,
light/dark/system themes, phone bottom navigation, and shareable URLs. The interface is in
English by default, with 11 more languages in the selector. Core strings — verdicts, reasons,
errors, disclaimer and the descriptive data-source labels — are translated, not just the
headline; the official footer attribution lines stay in static English in every language.
Ten of the twelve
are not native-reviewed and no complete key-for-key parity is claimed (Limits).

## Freshness, honestly

The token side and the comparison side do not move at the same speed, so the screen shows
both clocks instead of one "live" label. Measurements below are from 2026-12-15 with the US
market open; they are what was observed then, not a service guarantee.

| Surface | How fresh it is in this code |
|---|---|
| Selected token, opened or refreshed | `GET /api/check` re-reads up to the 8 deepest eligible Solana pools of that one token and its CoinGecko comparison in parallel, then its venue tickers, and recomputes the verdict from that reading. TickerOwl caches no check result, puts it on no CDN and sends it `no-store`; CoinGecko itself may still serve an upstream copy, so this is on demand, not cacheless in the absolute sense. The venue median is a second comparison, not the score reference: the fetch is new, but the age of each venue's data is not proved, the median is unweighted, and Solana venues are not excluded. If the tickers call fails, the previous labelled median stays and the verdict does not blank |
| Money in the pools (reserves) | REST readings only: the selected token's reserves come with its on-demand check, and list depth keeps the slower cache below |
| Comparison, every token | The REST all-issuer RWA aggregate for the underlying, labelled with its own timestamp. In measurements recorded on 15 December 2026 that timestamp was already 79–99 seconds old when it arrived. That is not a service guarantee or a limit on the age shown on screen: on Netlify the 120-second list poll can leave a comparison more than two minutes old before the next check, and its exact clock is the authority. Two of the seven Owl Score points use this delayed comparison. The token's own combined coin price is deliberately not used as the reference: it includes the main pool, so it is not this aggregate — measured 2026-12-15, the MCDx combined coin price was $289.53 on a $289.49 main pool while the RWA aggregate was $288.62. No free licence we found allows displaying a real-time US share price on a public site, so TickerOwl does not pretend to have one |
| Selected token, Netlify | REST only: `/api/live` answers `204` and the interface stays on the on-demand check, including a newly fetched venue median whose venue ages are not proved. No streaming connection is opened and no live label is shown |
| Jupiter route check | Fetched when you ask, for your amount; not cached and not a stream |
| Lists and the rest | Slower on purpose: the market list polls every 120 seconds, list depth and the 30-day chart are cached for 30 minutes, charts 5 minutes to 6 hours by range, candles 1–60 minutes by interval, pool activity 5 minutes, headlines 30 minutes, SEC filings 6 hours and display-currency rates 15 minutes. The verdict clocks are shown to the second; not every slower surface prints a computed age. The catalogue has no streaming update |

When a token is opened or refreshed, the verdict is recomputed from that REST reading
with the same transparent rules, always against the REST RWA aggregate. The selected token can
therefore be newer than the list behind it; each screen shows its own clocks. The freshness
line under the verdict says which clock is which, in all 12 interface languages. If a
refresh fails, the previous reading stays with its original time; it is never dressed up as
new. The REST check is the only hosted price path.

Not claimed anywhere in TickerOwl: a live underlying-share price, a one-second tick, streaming prices, the
whole catalogue updating continuously, live reserves for every pool, or "everything is real-time".

## Run it

Requires Node 20.12+ (for `process.loadEnvFile`; `netlify.toml` pins Node 22 for the hosted
configuration — a final hosted build on it is not claimed here). No dependencies and no
install step.

```bash
git clone https://github.com/zeroxfive05/bell-weather.git
cd bell-weather
cp .env.example .env   # optional; add COINGECKO_API_KEY for Analyst mode
npm test
npm start              # http://localhost:4173
```

`.env.example` contains names only, no real values: `COINGECKO_API_KEY` (empty),
`PORT` (change it if 4173 is taken), and the optional Owl Assistant pair
`CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_AI_TOKEN` plus an optional
`CLOUDFLARE_AI_MODEL` override. Check `GET /api/health` — it answers
`{"ok":true,"mode":"analyst"}` with a key and `"mode":"public"` without. Without
a key the server uses the public GeckoTerminal API, the UI labels itself **public data mode**,
and the CoinGecko-key surfaces are off (see Limits). With a key it uses CoinGecko Analyst
endpoints. Keys are read only server-side (`server.mjs` locally, the Netlify Function when
hosted) from the environment; they are never sent to the browser or committed. Locally the
server loads a gitignored `.env` beside `server.mjs`; on Netlify, set the variables in
Netlify's environment settings instead. An existing environment value always wins. Leaving
Cloudflare unset is supported: `/api/ask` returns 503 and the deterministic data answers carry
the page.

The submitted hosting is Netlify only. The Netlify Function in
`netlify/functions/api.mjs` is serverless: `/api/live` answers `204`, no streaming
connection is opened, and every token check is the on-demand REST reading of up to the 8
deepest eligible Solana pools. `npm start` (`server.mjs`) is the local development server;
the product and freshness claims in this README describe the Netlify REST deployment, and
no local-only behaviour is claimed as a hosted feature. The CoinGecko key is never sent to
a browser, put in a URL or query string, or included in any API response.

## Why open it again tomorrow?

- **Today's session briefing** — whether the regular US session is open, New York time, the
  next scheduled open/close, and breadth across the readable tokens in the 20-token core,
  shown as readable/total rather than presenting a partial reading as the catalogue size.
- **Since your last check** — the browser locally saves each asset's verdict, score and
  main-pool USD price. A comparison is shown only after at least four hours, so auto-refresh
  cannot manufacture a daily change; then the fresh reading becomes the next baseline. It
  follows the watchlist or, when the watchlist is empty, example tokens labelled as examples
  on screen (TSLAx · SPYx · NVDAx) — never presented as your watchlist. Nothing is sent to a
  server.
- **Pinned until Calm** — pin an asset and it stays in the briefing with its current light and
  score until it turns Calm. This is explicitly a local reminder, not a push notification.

**Wallet (read-only, 20 core tokens only)** — paste a public Solana address; no connect, no
signature, nothing stored. It shows which of the 20 core tokens are there, paper value versus
a rough exit from the main pool, and says plainly that the extended catalog is not checked. An
empty result means "none of these 20", not "nothing at all".

## How CoinGecko API is used

CoinGecko data is the product, not decoration. The RWA reference and the Solana pools
move the verdict; charts, pool activity, related headlines and display-currency conversion
support the decision and never change the score. Freshness per surface is in the Freshness
section above; the short version is that the selected token — up to its 8 deepest eligible
pools, comparison and median — is re-read on demand over REST, and the comparison is the
REST RWA aggregate, with the pool/check and comparison clocks on screen.

| Endpoint | Mode in this build (plan entitlements not re-proved here) | Use in TickerOwl |
|---|---|---|
| `GET /rwas/markets?asset_type=stock\|etf` | Analyst key mode here | Aggregated tokenized reference price, 24h range/volume and 7-day sparkline for the 20 curated symbols (no market-cap surface is shown) |
| `GET /rwas/{id}/tickers` | Analyst key mode here | Venue median across the RWA tickers CoinGecko returns, after removing CoinGecko-flagged anomalies, stale rows and broken pairs. It is unweighted, Solana venues are not excluded, and the age of each venue's data is not proved; it is a second comparison, never the score reference. Read on demand for the token you open, with no result cache here; the lists keep a slower depth copy |
| `GET /rwas/{id}/market_chart?days=1\|7\|30\|90\|365\|max` | Analyst key mode here | Aggregated token chart, fetched lazily one asset/range at a time and cached; shorter real histories are labelled with their start date, never stretched |
| `GET /exchange_rates` + `GET /simple/price` | Analyst | Display-currency conversion only, cached 15 minutes. All scoring stays USD; there is no FX page |
| `GET /onchain/networks/solana/tokens/{address}/pools?include=dex` | Key mode; public fallback below | Solana pools per mint: price, reserves, 24h volume/change, DEX names; up to the 8 deepest base-token pools with at least $1k reserve, with the counts shown stated |
| `GET /onchain/networks/solana/tokens/{address}/ohlcv/{minute\|hour\|day}` | Analyst key mode here | Real pool OHLCV candles from the token's most liquid pool, one lazy call per asset/interval; fewer than eight real candles is an error, never filler |
| `GET /onchain/networks/solana/pools/{pool}/trades` + `GET /onchain/networks/solana/tokens/{address}/info` + `.../holders_chart` | Analyst | Lazy pool activity per stock/ETF token: last main-pool swap, swaps in 24h, holders; context, not a signal |
| `GET /news?language=...` (+ `coin_id=solana`) | Analyst | Original CoinGecko headlines, only inside a token detail when the id, token or name really matches. There is no general-news page |
| `GET /onchain/wallets/{address}/balances` | Analyst | Read-only public-address check for the 20 core mints, paged under a per-page rate budget — over budget is an honest 429, never a partial wallet — never cached or stored; no connect, no signature |
| Public fallback: `GET https://api.geckoterminal.com/api/v2/networks/solana/tokens/{mint}/pools` | Keyless, rate-limited | Same onchain pool fields before an Analyst key exists |

`GET /api/check` is TickerOwl's own route, not a CoinGecko endpoint. With a key it makes
the calls the decision needs for that one token — its Solana pools and its RWA comparison in
parallel, then its venue tickers for the median — coalesces identical in-flight checks,
rate-limits per address, and caches no result here; CoinGecko may still
serve an upstream copy, and a newly fetched venue median does not prove each venue's data
is new. A tickers failure leaves the labelled median
copy instead of blanking the verdict; keyless, it reads the public pools only. The 30-day
chart, headlines and SEC filings are not refetched here and keep their own times.

The address/link check is a catalog user, not a scanner: a pasted address is matched against
the core and lazy catalog the app already knows, an unknown address makes **no upstream
call**, and a lazy match loads that one token's catalog reading.

Official non-CoinGecko complements, never the core and never a substitute price: Jupiter's
keyless lite quote API (`lite-api.jup.ag/swap/v1/quote`, read-only route check for your
simulator amount rounded to whole dollars between US$10 and US$100,000, fetched on each
check with only identical in-flight clicks coalesced, no transaction), SEC EDGAR submissions (`data.sec.gov`, curated CIKs,
6-hour cache), and the official Fed/BLS/NYSE agenda dates in code. CoinGecko artwork is served
same-origin through a narrow `/api/img` proxy limited to the two image hosts the API returns.

**Display currency is conversion only.** One cached CoinGecko call lets a person see a token
price in a unit they think in. It opens no crypto, FX or gold page, adds no market context,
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
rules score the on-demand token check — always against the REST reference — so a surface never
invents its own score; the selected token can simply be newer than the list behind it, and
its clocks say so. Slower surfaces are cached per surface — not every one prints a
computed age — and a
slow optional section is named in `degraded`, never silently empty or invented.

**Powered by Coingecko. On-chain data powered by GeckoTerminal.** In the app footer,
"Powered by Coingecko" is static English in every language, beside the CoinGecko API
logo linked to https://www.coingecko.com; "On-chain data powered by" sits beside the
GeckoTerminal logo linked to GeckoTerminal. The logos have light and dark versions and
are self-hosted; descriptive data-source labels elsewhere are translated. Not every
slower surface prints a computed age (Freshness above).
Attribution is not endorsement: TickerOwl is not a CoinGecko or GeckoTerminal partner, and
its scores and labels are its own. Their rendering on the final deployed build still
has to be checked live; it is not claimed here.

## How Solana is used

The pool numbers in the verdict come from Solana onchain DEX pools for 20 real xStocks token
mints — 16 stocks (TSLAx, AAPLx, NVDAx, GOOGLx, AMZNx, MSTRx, MSFTx, METAx, CRCLx, COINx,
SPCXx, GMEx, HOODx, MCDx, AVGOx, PLTRx) and 4 ETFs (SPYx, QQQx, SLVx, GLDx), US-linked stock/ETF tokens;
the New York check is the regular NYSE clock, not proof that every underlying is listed — filtered so the asset is the pool's base
token. The lazy catalog beyond that core is the same onchain reading, not a second data
source: each of its 83 candidates carries its real Solana mint, and only the page actually
requested is checked. A catalog row gets a light only when an eligible pool was proven in that REST reading
for its mint and the price is coherent with that reference; otherwise it is held back
with the reason, and a dated audit reserve is never presented as current liquidity.

Solana is also how a person arrives: an exact mint address, or a Jupiter, GeckoTerminal or
Solscan link containing one, is matched to the catalog — the address someone sent you is the
thing being checked, not a name that could be a copy. The app shows the mint address, main
pool, competing pools and DEXes, reserves, 24h volume, pool candles and activity, links each
pool to its official GeckoTerminal page, preselects the mint in a Jupiter deep link, can
request Jupiter's read-only route check for your rounded amount (US$10–100,000), and can read a pasted public
address's balances for the 20 core mints from CoinGecko. No wallet connection, signature,
transaction, or spend is required — or possible — in TickerOwl. No Solana RPC is used.

## If you want the reasons

- **Market** — one search across the 20-token core and the lazy catalog, all/stocks/ETFs and
  verdict filters, sort, 7-day CoinGecko sparklines; the catalog is checked one page at a
  time, thin tokens labelled, and recently viewed tokens sit below. The watchlist lives on
  Watch, not as a second door here.
- **Token detail** — the plain verdict and Owl Score first, then, directly below the detail
  tabs, the Price chart, open by default when chart data is available and closable, before
  Why this light and the seven checks; the chart is not buried under an "advanced" label a
  first-timer has to guess at. The score tiles carry only their points and label. Why this light keeps
  the plain reasons and threshold meters (plus the New York clock); each metric's exact
  value sits once, as a chip on the first check row of its group, and every one of the
  seven closed check rows shows its pass/fail and threshold and opens to its own plain explanation. It also shows the four prices
  in order (main, reference, venue median as a second comparison, lowest price among the comparable pools above); related
  CoinGecko headlines first when they really match that token (up to three, with source and
  time), a short honest empty state with the agenda when none do, and the reading's numbers
  below — never a claimed cause; simulator, pools, token info, SEC filings where they
  exist, recent history, similar tokens of the same type, and a Jupiter deep link that
  preselects the token.
- **Watch and Wallet** — starred tokens, since your last check and pins until Calm, saved only
  in this browser; the Wallet page is the read-only public-address check for the 20 core
  tokens.
- **Owl Assistant, Agenda and Learn** — free questions on stocks, ETFs, stock tokens, pools and the app, official
  Fed/BLS/NYSE dates only, and the seven transparent checks, a plain-words glossary, sources, limits
  and local-only privacy.

Rejected on purpose: Buy/trading, accounts, ads, community, ungrounded AI chat, yield,
liquidations, airdrops, invented sentiment, predictions and generic market surfaces.

**Agenda** — official Fed/BLS/NYSE dates only (FOMC, CPI, Employment, PPI, holidays, early
closes), in New York and local time, with a countdown. A schedule, not results: no
Actual/Forecast/Previous or earnings, for want of a reliable free licensed source. Related
news is CoinGecko `/news` inside a token detail only when it really matches; no news page.

**Charts.** Area and Candles, deliberately plain: timeframe, a readout of the point you
inspect, real volume where the source has it, and expand — no indicators, drawing tools or
zoom/pan. Area volume is rolling 24-hour, never per-interval bars; candles are one Solana
pool, which may differ from the scored main pool, and empty intervals stay skipped.

## Owl Assistant

Ask freely in your own words — suggested questions are only examples, beginner how-to first.
Owl Assistant covers the current TickerOwl data and general concepts about stocks, ETFs, stock tokens,
pools, liquidity, the US exchange and its hours, and TickerOwl features; "how do I buy
stocks?" gets the regulated-broker route versus the Solana-token route, with general safe
steps and no recommendation. Off-topic questions get one short refusal. Every answer is
labelled, with its source and update time when data was used.
Answers can open the relevant TickerOwl page. It does not buy or sell, predict, or advise,
and it is not a general assistant.

The public name is Owl Assistant, not an AI claim. Deterministic TickerOwl data and
help rules answer without a model, labelled not AI. When configured server-side, `POST /api/ask` may send a free
question, the UI language and a compact, size-capped server-built snapshot — no wallet
address, mint, pool address or browser watchlist, and prediction and watchlist questions
never reach a model — under a prompt that answers in-scope concepts, allows numbers only
from that server data, refuses off-topic briefly, and refuses predictions and advice.
The only model provider is the free Cloudflare Workers AI call — no
Netlify AI Gateway and no Netlify credits are spent on AI. A Cloudflare AI label appears
only after a real model success; without that configuration, or
on any upstream failure, the endpoint answers an honest 503 and the local data and concept
answers carry the page — never a fake AI reply. The prompt is not the only gate: a model
answer whose numbers are not in that server data or the question, or that contains a plain
prediction or advice phrase, is refused and the labelled local answer is used instead, so
the model may fall back more often than a prompt alone would. Owl Assistant reads the
server list snapshot (its own time is shown; a degraded copy can be older), not the selected token's on-demand check, and its source line carries that snapshot's time; it is never called live. The final build still needs its live smoke test, and no final-build AI answer is claimed here. An AI answer would still be model output checked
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
  `/api/*` Function, which reads secrets only from the Netlify environment.
- `test/` — Node test suite (`npm test`), no network or key required.
- `public/` — the framework-free consumer UI: address check, verdict and seven checks,
  simulator, pools, watchlist, Wallet, Owl Assistant, agenda and Learn; phone bottom navigation,
  light/dark/system, shareable URLs.

Some unreachable code from removed generic surfaces remains server-side; the UI does not link
to it, old deep links return to Market, and none of it is claimed as a feature. Token/source
marks remain their owners' trademarks, shown only for identification; the owl mark
is TickerOwl's own. Inter is self-hosted (OFL 1.1); some scripts use the system font.

## Limits

- No live underlying-stock spot price anywhere, and no live reference either. The reference
  is CoinGecko's all-issuer RWA aggregate, a labelled REST reading whose timestamp was
  79–99 seconds old when it arrived in the measurements recorded on 15 December 2026; the
  age on screen can be greater, especially between Netlify polls, and the exact clock is
  shown. Two of the seven score points depend on that delayed reference and can change the
  verdict. A small gap is not proof of a bargain. Netlify is REST throughout: up to the 8
  deepest eligible Solana pools and the reference are readings with their own clocks, not
  streaming prices. Conditions only — never a
  forecast,
  signal or advice, and a stock token is not an ordinary share; issuer, rights and regional
  rules may differ.
- A 20-token curated core plus 83 lazy-catalog candidates (audit snapshot dated 2026-12-12;
  its reserves are never shown as live). How many are shown moves with the data; no fixed catalogue size is claimed. The Wallet page reads the 20 core
  tokens only. A pre-buy check should not hide the hard cases, so SLVx stays in with a
  very-thin-pool badge when the data says so (its main pool was about $3k on 2026-12-12;
  the screen shows the current reading, not that dated figure).
- An address outside the catalog gets no score and no scan, even if it is real. Addresses are
  validated as 32-byte base58, case-sensitive. X posts are not fetched: there is no safe,
  reliable official route without a login or key before the deadline, so a link without an
  address asks for the address itself.
- Dividend multipliers are not corrected. One raw xStocks token can represent more than
  one share after dividends (MCDx was measured at 1.026136), so dividend payers can sit
  systematically above the all-issuer aggregate and be scored down for it; that gap alone
  is not proof a token is expensive, and no per-token multiplier correction is claimed
  because the aggregate's raw/scaled unit is not proven per token. Pool totals and volume
  cover up to the 8 deepest eligible pools on the first upstream page, not every pool that
  exists. Rate limits are per warm instance, not a global quota.
- The simulator is uncapped paper math in one pool, before fees, not a quote, and its token
  amount is at the pool price in that reading, before pressure (above); the Jupiter
  button checks a route for that simulator amount rounded to whole dollars and clamped to
  US$10–100,000, and Jupiter may split a swap across pools. SEC filings exist only where EDGAR has matching recent forms.
- Regular New York hours plus scheduled NYSE holidays and 13:00 early closes for 2026–2028;
  unscheduled halts and later years are not covered. The agenda is a schedule, with no results
  or earnings dates.
- Twelve languages: English, Bahasa Indonesia, Español, Português, Tiếng Việt, 简体中文, 日本語, 한국어,
  हिन्दी, Français, Türkçe and ไทย. **Ten of the twelve are not native-reviewed**, and no
  complete key-for-key parity is claimed. iOS/Safari and a real screen reader are not proven
  yet, and no native app is claimed.
- Owl Assistant answers current-data questions only from TickerOwl server data and general in-scope
  concepts without remembered numbers, and labels every answer; a final-build model answer
  is not proven yet (above), so no AI name is claimed. No push notifications, no account,
  and no offline mode.
- Slower data is cached per surface in one warm Netlify Function instance, and not every
  slower surface prints a computed age. TickerOwl keeps no result cache for the
  selected-token check, its median or the Jupiter route check, but CoinGecko may serve an
  upstream copy and the venue ages behind a newly fetched median are not proved — so
  a cold instance refetches upstream data and a rate-limited upstream can mean labelled
  last-good data or missing optional sections, never invented numbers. Keyless public mode is
  narrower: Solana pools from public GeckoTerminal, the labelled liquidity-weighted pool average shown without price-check points, the agenda and the read-only Jupiter/SEC complements; references, venues, the
  lazy catalog, charts and candles, related news, activity, display currencies and Wallet
  need the server-side CoinGecko key, and prices stay USD without
  it.
- Not proven yet, and not claimed: this exact build on a live URL, a live audit of it,
  a fresh clone of the synced repository, and real users. The frozen 20261215w package
  passed 240/240 Node 22 tests without a key; a targeted chart-keyboard check passed
  6/6 (phone light and dark plus desktop dark, area and candle charts, on a local
  degraded fixture, not live data) and a local smoke check passed 5/5. A full browser
  QA of this exact build has not been run, and the other scroll-restoration callers
  changed with it were code-audited and string-tested, not each browser-tested.
  No users, traction,
  accuracy or savings are claimed — none are measured.

Sources: Long Tail Builder Kit (https://faint-thicket-5vqq.here.now/KIT.md), CoinGecko RWA
docs (https://docs.coingecko.com/reference/rwas-markets), CoinGecko changelog
(https://docs.coingecko.com/changelog?page=3).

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
the pool price is per. The wallet on the final deployed build is still unproven.

</details>

## AI disclosure

Zerofive05 is the real person who owns this entry and is responsible for it. AI tools
assisted with coding, auditing and documentation. Owl Assistant inside the app is separate
from this: its answers are labelled one by one, a model label appears only after a real
model success, and no model answer is claimed for the final build yet (above).

## Deployment

No public deployment of this build is claimed in this README yet, and there is no second
host or mirror. `netlify.toml` defines the intended serverless deployment (tests first,
the static UI plus shared `lib.mjs` in `dist/`, one server-side Function behind `/api/*`,
`/api/live` answering `204`, REST throughout, no streaming). Secrets are entered only in
Netlify's environment-variable UI and never stored in Git or sent to the browser.
`npm start` (`server.mjs`) is the local development server; no local-only behaviour is
claimed as a hosted feature, and a live audit of this exact build has not been done yet.
