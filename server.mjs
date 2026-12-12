import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
import {ASSETS,marketStatus,num,summarizePools,summarizeVenues,summarizeChart} from './lib.mjs';

// Local convenience only: a gitignored .env beside this file. Real hosts set
// the variable themselves, and an existing environment value always wins.
try{process.loadEnvFile(fileURLToPath(new URL('./.env',import.meta.url)))}catch{}
const root=fileURLToPath(new URL('./public/',import.meta.url));
const PORT=Number(process.env.PORT||4173), KEY=process.env.COINGECKO_API_KEY||'';
const CACHE_MS=120000, DEPTH_CACHE_MS=30*60000, PUBLIC_PACE_MS=2500;
let cache=null, inFlight=null, cooldownUntil=0;
let depthCache=null, depthInFlight=null; // tickers + 30-day chart, slower-moving
const lastGood=new Map(); // in-memory only; always labelled stale when reused

class UpstreamError extends Error {
  constructor(status,pathname,retryAfter=null){
    super(`Upstream ${status} ${pathname}`);
    this.status=status; this.retryAfter=retryAfter;
  }
}
async function getJSON(url,headers={}){
  if(Date.now()<cooldownUntil) throw new UpstreamError(429,new URL(url).pathname);
  const r=await fetch(url,{headers:{accept:'application/json','user-agent':'BellWeather-LongTail/0.2',...headers},signal:AbortSignal.timeout(20000),redirect:'error'});
  if(!r.ok){
    const retry=Number(r.headers.get('retry-after'));
    if(r.status===429) cooldownUntil=Date.now()+(Number.isFinite(retry)&&retry>0?retry*1000:15*60000);
    throw new UpstreamError(r.status,new URL(url).pathname,Number.isFinite(retry)?retry:null);
  }
  return r.json();
}
function poolFrom(x,included=[]){
  const a=x.attributes||{}, dexId=x.relationships?.dex?.data?.id;
  const dex=included.find(i=>i.id===dexId)?.attributes?.name||dexId||'Solana DEX';
  return {address:a.address,name:a.name,dex,price:num(a.base_token_price_usd),reserve:num(a.reserve_in_usd),volume24h:num(a.volume_usd?.h24),change24h:num(a.price_change_percentage?.h24),transactions24h:a.transactions?.h24||null,createdAt:a.pool_created_at||null};
}
async function publicPools(asset){
  const d=await getJSON(`https://api.geckoterminal.com/api/v2/networks/solana/tokens/${asset.mint}/pools?include=dex&page=1`);
  // This endpoint can return the token as quote token too; base-price fields would
  // then describe the other token. Keep only pools where our mint is the base token.
  return (d.data||[]).filter(x=>x.relationships?.base_token?.data?.id===`solana_${asset.mint}`).map(x=>poolFrom(x,d.included||[]));
}
async function analystPools(asset){
  // Verified live 2026-12-12: the pools-by-token endpoint returns the full
  // pool list with DEX names (top_pools on the token endpoint returns only a
  // few). Same base-token filter as public mode.
  const d=await getJSON(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/${asset.mint}/pools?include=dex&page=1`,{'x-cg-pro-api-key':KEY});
  return (d.data||[]).filter(x=>x.relationships?.base_token?.data?.id===`solana_${asset.mint}`).map(x=>poolFrom(x,d.included||[]));
}
async function rwaReferences(){
  if(!KEY) return {};
  const out={};
  for(const type of ['stock','etf']){
    const symbols=ASSETS.filter(a=>a.type===type).map(a=>a.symbol.toLowerCase()).join(',');
    const q=new URLSearchParams({asset_type:type,symbols,per_page:'250',page:'1',sparkline:'true',price_change_percentage:'24h,7d'});
    const rows=await getJSON(`https://pro-api.coingecko.com/api/v3/rwas/markets?${q}`,{'x-cg-pro-api-key':KEY});
    for(const r of Array.isArray(rows)?rows:[]){
      const m=r.tokenized_market_data||{};
      const spark=Array.isArray(m.sparkline_in_7d?.price)?m.sparkline_in_7d.price.map(num).filter(v=>v>0):[];
      out[String(r.symbol||'').toUpperCase()]={id:r.id||null,image:typeof r.image==='string'?r.image:(r.image?.large||r.image?.small||null),price:num(m.current_price),change24h:num(m.price_change_percentage_24h),change7d:num(m.price_change_percentage_7d_in_currency),high24h:num(m.high_24h),low24h:num(m.low_24h),totalVolume:num(m.total_volume),marketCap:num(m.market_cap),sparkline7d:spark,lastUpdated:m.last_updated||null};
    }
  }
  return out;
}
// Depth layer (Analyst only, verified live 2026-12-12): RWA tickers across
// venues/chains and the 30-day aggregated token chart. Cached far longer than
// pools; a failure here never takes the main verdict down.
async function loadDepth(refs){
  if(!KEY) return {};
  if(depthCache&&Date.now()-depthCache.at<DEPTH_CACHE_MS) return depthCache.data;
  depthInFlight??=(async()=>{
    const out={};
    const queue=ASSETS.filter(a=>refs[a.symbol]?.id);
    async function worker(){
      for(let a=queue.shift();a;a=queue.shift()){
        const id=refs[a.symbol].id, entry={venues:null,chart:null};
        try{
          const t=await getJSON(`https://pro-api.coingecko.com/api/v3/rwas/${id}/tickers`,{'x-cg-pro-api-key':KEY});
          entry.venues=summarizeVenues(t.tickers,refs[a.symbol].price);
        }catch(e){if(e.status===429)throw e}
        try{
          const c=await getJSON(`https://pro-api.coingecko.com/api/v3/rwas/${id}/market_chart?vs_currency=usd&days=30`,{'x-cg-pro-api-key':KEY});
          entry.chart=summarizeChart(c.tokenized_prices);
        }catch(e){if(e.status===429)throw e}
        out[a.id]=entry;
      }
    }
    await Promise.all([worker(),worker(),worker(),worker()]);
    depthCache={at:Date.now(),data:out}; return out;
  })().finally(()=>{depthInFlight=null});
  return depthInFlight;
}
async function loadFresh(){
  const market=marketStatus(); let refs={},depth={},refError=null,rateLimited=Date.now()<cooldownUntil;
  if(!rateLimited){
    try{refs=await rwaReferences()}
    catch(e){refError=String(e.message||e); rateLimited=e.status===429}
  }
  // Depth and pools run together in Analyst mode; a cold judge visit should
  // not wait for them one after another. Keyless public mode stays sequential.
  const depthPromise=(!rateLimited&&Object.keys(refs).length)
    ? loadDepth(refs).catch(e=>{if(e.status===429)rateLimited=true; return depthCache?.data||{}})
    : Promise.resolve({});
  const poolResults=KEY&&!rateLimited
    ? new Map(await Promise.all(ASSETS.map(async a=>{
        try{return [a.id,{pools:await analystPools(a)}]}catch(e){return [a.id,{error:e}]}
      })))
    : null;
  depth=await depthPromise;
  const assets=[];
  for(const asset of ASSETS){ // sequential: polite to the keyless public API
    if(rateLimited&&!poolResults?.get(asset.id)?.pools){
      const old=lastGood.get(asset.id);
      assets.push(old?{...old,stale:true,error:'Upstream rate limited; showing last good data'}:{...asset,summary:null,rwa:null,stale:false,error:'Upstream rate limited'});
      continue;
    }
    try{
      const pre=poolResults?.get(asset.id);
      if(pre?.error) throw pre.error;
      const pools=pre?pre.pools:await publicPools(asset);
      const ref=refs[asset.symbol]||null;
      const summary=summarizePools(pools,ref?.price,market);
      const d=depth[asset.id]||{};
      const venues=d.venues?{...d.venues,mainVsMedianPct:summary?(summary.main.price-d.venues.medianPrice)/d.venues.medianPrice*100:null}:null;
      const row={...asset,summary,rwa:ref,venues,chart:d.chart||null,stale:false,fetchedAt:new Date().toISOString(),error:null};
      if(row.summary) lastGood.set(asset.id,row);
      assets.push(row);
    }catch(e){
      rateLimited=e.status===429;
      const old=lastGood.get(asset.id);
      assets.push(old?{...old,stale:true,error:String(e.message||e)}:{...asset,summary:null,rwa:null,stale:false,error:String(e.message||e)});
    }
    if(!KEY&&!rateLimited) await new Promise(r=>setTimeout(r,PUBLIC_PACE_MS));
  }
  const data={generatedAt:new Date().toISOString(),mode:KEY?'coingecko_analyst':'public_geckoterminal',market,assets,refError,rateLimited,cooldownUntil:cooldownUntil?new Date(cooldownUntil).toISOString():null,attribution:'Data by CoinGecko API; Solana onchain pool data via GeckoTerminal'};
  cache={at:Date.now(),data}; return data;
}
async function load(){
  if(cache&&Date.now()-cache.at<CACHE_MS) return cache.data;
  if(Date.now()<cooldownUntil&&cache) return cache.data;
  inFlight??=loadFresh().finally(()=>{inFlight=null});
  return inFlight;
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png'};
http.createServer(async(req,res)=>{
  try{
    const u=new URL(req.url,'http://x');
    if(u.pathname==='/api/health'){res.writeHead(200,{'content-type':'application/json'});return res.end(JSON.stringify({ok:true,mode:KEY?'analyst':'public'}))}
    if(u.pathname==='/api/assets'){const d=await load();res.writeHead(200,{'content-type':'application/json','cache-control':'public, max-age=30'});return res.end(JSON.stringify(d))}
    if(u.pathname==='/lib.mjs'){const body=await readFile(fileURLToPath(new URL('./lib.mjs',import.meta.url)));res.writeHead(200,{'content-type':'text/javascript','x-content-type-options':'nosniff'});return res.end(body)} // shared logic, no secrets
    const rel=u.pathname==='/'?'index.html':normalize(decodeURIComponent(u.pathname)).replace(/^\/+/,'');
    if(rel.startsWith('..')||rel.includes('/../')) throw new Error('bad path');
    const body=await readFile(join(root,rel));
    res.writeHead(200,{'content-type':types[extname(rel)]||'application/octet-stream','x-content-type-options':'nosniff','referrer-policy':'no-referrer'});res.end(body);
  }catch(e){res.writeHead(e.code==='ENOENT'?404:500,{'content-type':'application/json'});res.end(JSON.stringify({error:String(e.message||e)}))}
}).listen(PORT,'0.0.0.0',()=>console.log(`Bell Weather http://localhost:${PORT} mode=${KEY?'analyst':'public'}`));
