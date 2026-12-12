# Publish Bell Weather (free, secret-safe)

App verified in Analyst mode, 8/8 assets, on 2026-12-12.

## Safe path: GitHub + Netlify Free

1. Use the public GitHub repo `zeroxfive05/bell-weather`, with this `app/`
   folder as the repo root. `.gitignore` excludes `.env`, `dist/`, and
   `.netlify/`; before pushing, confirm `.env` is not listed by
   `git status` and scan the files being uploaded for secrets.
2. In Netlify, import the GitHub repo on the Free plan. `netlify.toml`
   supplies everything else: it runs `npm test`, builds `dist/` from
   `public/` plus the shared secret-free `lib.mjs`, deploys
   `netlify/functions/api.mjs`, whose config routes `/api/*` to it.
   Do not add a card or choose a paid plan.
3. In Netlify's environment-variable UI, set `COINGECKO_API_KEY` with
   **Functions** scope (not a client/public variable). Paste the value only
   into that dashboard field. It must never enter `netlify.toml`, Git, the
   browser bundle, screenshots, logs, or chat.
4. Deploy, then check the live URL without logging in: `/api/health` should
   say `{"ok":true,"mode":"analyst"}`, `/lib.mjs` should load, and the home
   page should show eight assets with charts and venue medians.
5. Record the ≤3-minute demo from the live URL (English default), then submit
   on Superteam before **2026-12-15 23:59 UTC** with: live link, public repo,
   demo video, README (includes "How CoinGecko API is used" + attribution),
   `.env.example`.

## Known trade-offs

- The API cache lives in a warm Function instance (pools 2 min,
  tickers/charts 30 min), so a cold instance fetches upstream data again.
  There is no always-on server to keep it warm on the Free plan.
- If the Analyst key is absent or revoked, the app falls back to keyless
  public GeckoTerminal mode and labels itself as such; tickers/charts hide.
  Keyless requests are deliberately paced, so that fallback is slower.
- Analyst access ends 2026-12-31, after judging; the public fallback keeps
  the link alive afterwards.
- `render.yaml` remains only as an alternative Node-host configuration;
  Netlify is the prepared free deployment path.

## Local preview

```bash
npm test && npm start   # http://localhost:4173, loads gitignored .env
```

`server.mjs` and the Netlify Function share `api-core.mjs`, so local and
hosted API behaviour cannot drift apart.
