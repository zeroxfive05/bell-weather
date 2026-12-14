import {createApi,createWebHandler} from '../../api-core.mjs';

// COINGECKO_API_KEY, CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_AI_TOKEN must be
// set in Netlify's environment-variable UI with Functions scope (plus the
// optional CLOUDFLARE_AI_MODEL override). They are read only here, on the
// server, and are never sent to the browser or stored in this repository.
// Without the Cloudflare pair, POST /api/ask answers an honest 503 and the
// client falls back to its deterministic data rules.
export default createWebHandler(
  createApi({key:process.env.COINGECKO_API_KEY||'',
    cloudflareAccountId:process.env.CLOUDFLARE_ACCOUNT_ID||'',
    cloudflareAiToken:process.env.CLOUDFLARE_AI_TOKEN||'',
    cloudflareAiModel:process.env.CLOUDFLARE_AI_MODEL||''})
);

export const config={
  path:'/api/*',
  // POST exists only for /api/ask; the handler rejects it everywhere else.
  method:['GET','POST']
};
