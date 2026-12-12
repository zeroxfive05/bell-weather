# Publish Bell Weather (free, secret-safe)

App verified in Analyst mode, 8/8 assets, on 2026-12-12.

## Fastest safe path: GitHub + Render free

1. Create a **public** GitHub repo, e.g. `zeroxfive05/bell-weather`, and push
   this `app/` folder as the repo root. `.gitignore` already excludes `.env`;
   before the first push, run `git status` and confirm `.env` is not listed,
   and `grep -r "CG-" --exclude=.env .` returns nothing.
2. On render.com, sign in with GitHub → **New → Blueprint** → pick the repo.
   `render.yaml` is read automatically: free Node web service, `npm test`
   build, `npm start`, health check `/api/health`.
3. Render asks for `COINGECKO_API_KEY` because the blueprint declares it
   `sync: false`. Paste the key **only into Render's dashboard field** (from
   the CoinGecko email). It never enters Git, the client, or chat.
4. Deploy, then check the live URL: `/api/health` should say
   `{"ok":true,"mode":"analyst"}`, and the home page should show eight assets
   with charts and venue medians.
5. Record the ≤3-minute demo from the live URL (English default), then submit
   on Superteam before **2026-12-15 23:59 UTC** with: live link, public repo,
   demo video, README (includes "How CoinGecko API is used" + attribution),
   `.env.example`.

## Known trade-offs

- Render free spins down after ~15 minutes idle; first judge visit can take
  roughly a minute to wake, then ~5 seconds of upstream fetching. Data is
  cached after that (pools 2 min, tickers/charts 30 min).
- If the Analyst key is absent or revoked, the app falls back to keyless
  public GeckoTerminal mode and labels itself as such; tickers/charts hide.
- Analyst access ends 2026-12-31, after judging; the public fallback keeps
  the link alive afterwards.

## Local preview

```bash
npm test && npm start   # http://localhost:4173, loads gitignored .env
```
