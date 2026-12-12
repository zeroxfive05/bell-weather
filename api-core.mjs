import {ASSETS,marketStatus,num,summarizePools,summarizeVenues,summarizeChart} from './lib.mjs';

// Server-side API shared by the local Node server and the Netlify Function.
// The CoinGecko key is supplied by the host environment, used only in
// upstream request headers here, and never included in a response.
export function createApi({key='',fetchImpl=fetch,publicPaceMs=2500}={}){
  const KEY=key;
  const CACHE_MS=120000, DEPTH_CACHE_MS=30*60000;
  let cache=null, inFlight=null, cooldownUntil=0;
  let depthCache=null, depthInFlight=null; // tickers + 30-day chart, slower-moving
  let refsCache=null, fxCache=null, fxInFlight=null;
  const chartCache=new Map(), chartInFlight=new Map();
  // CoinGecko RWA market_chart: days is any integer or "max"; 1 day is
  // 5-minutely, 2-90 days hourly, above 90 daily. Stock/ETF history starts
  // 2025-07-01 at the earliest, so every response carries its real from/to
  // and the client labels shorter histories honestly. Ranges are fetched
  // lazily, one asset at a time, never all ranges for all assets.
  const CHART_RANGES={'24h':{days:'1',cacheMs:5*60000},'7d':{days:'7',cacheMs:30*60000},'30d':{days:'30',cacheMs:30*60000},'90d':{days:'90',cacheMs:30*60000},'1y':{days:'365',cacheMs:6*3600000},all:{days:'max',cacheMs:6*3600000}};
  const lastGood=new Map(); // in-memory only; always labelled stale when reused

  class UpstreamError extends Error {
    constructor(status,pathname,retryAfter=null){
      super(`Upstream ${status} ${pathname}`);
      this.status=status; this.retryAfter=retryAfter;
    }
  }
  async function getJSON(url,headers={}){
    if(Date.now()<cooldownUntil) throw new UpstreamError(429,new URL(url).pathname);
    const r=await fetchImpl(url,{headers:{accept:'application/json','user-agent':'BellWeather-LongTail/0.2',...headers},signal:AbortSignal.timeout(20000),redirect:'error'});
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
    if(refsCache&&Date.now()-refsCache.at<DEPTH_CACHE_MS) return refsCache.data;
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
    if(Object.keys(out).length) refsCache={at:Date.now(),data:out};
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
            const c=await getJSON(`https://pro-api.coingecko.com/api/v3/rwas/${id}/market_chart?days=30`,{'x-cg-pro-api-key':KEY});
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
  async function loadChart(assetId,range){
    const spec=CHART_RANGES[range], asset=ASSETS.find(a=>a.id===assetId);
    if(!spec||!asset) return {statusCode:400,body:{error:'unknown asset or range'}};
    if(!KEY) return {statusCode:503,body:{error:'chart ranges need the CoinGecko Analyst server mode'}};
    const cacheKey=assetId+':'+range, hit=chartCache.get(cacheKey);
    if(hit&&Date.now()-hit.at<spec.cacheMs) return {statusCode:200,body:hit.data};
    if(!chartInFlight.has(cacheKey)){
      chartInFlight.set(cacheKey,(async()=>{
        const refs=await rwaReferences(), id=refs[asset.symbol]?.id;
        if(!id) return null;
        const c=await getJSON(`https://pro-api.coingecko.com/api/v3/rwas/${encodeURIComponent(id)}/market_chart?days=${spec.days}`,{'x-cg-pro-api-key':KEY});
        const chart=summarizeChart(c.tokenized_prices);
        if(!chart) return null;
        const data={asset:assetId,range,requestedDays:spec.days,chart,fetchedAt:new Date().toISOString()};
        chartCache.set(cacheKey,{at:Date.now(),data}); return data;
      })().finally(()=>chartInFlight.delete(cacheKey)));
    }
    try{
      const data=await chartInFlight.get(cacheKey);
      return data?{statusCode:200,body:data}:{statusCode:404,body:{error:'no chart history for this asset and range'}};
    }catch(e){
      const old=chartCache.get(cacheKey);
      if(old) return {statusCode:200,body:{...old.data,stale:true}};
      return {statusCode:e.status===429?429:502,body:{error:'chart data unavailable right now'}};
    }
  }

  // Display currencies. Internal accounting stays USD (every CoinGecko RWA
  // and pool field is USD); this only supplies conversion rates. Fiat comes
  // from CoinGecko /exchange_rates (BTC-based, so each rate is divided by the
  // USD row), SOL/USDC from /simple/price. One pair of calls, cached 15
  // minutes; a failure keeps USD-only rather than inventing a rate.
  async function loadFx(){
    if(!KEY) return null;
    if(fxCache&&Date.now()-fxCache.at<15*60000) return fxCache.data;
    fxInFlight??=(async()=>{
      const [xr,sp]=await Promise.all([
        getJSON('https://pro-api.coingecko.com/api/v3/exchange_rates',{'x-cg-pro-api-key':KEY}),
        getJSON('https://pro-api.coingecko.com/api/v3/simple/price?ids=solana,usd-coin&vs_currencies=usd',{'x-cg-pro-api-key':KEY}).catch(()=>({}))]);
      const rows=xr.rates||{}, usd=num(rows.usd?.value);
      if(!usd) return fxCache?.data||null;
      const rates={USD:1};
      for(const c of ['idr','eur','gbp','jpy','brl','vnd']){const v=num(rows[c]?.value);if(v>0)rates[c.toUpperCase()]=v/usd}
      if(num(sp.solana?.usd)>0)rates.SOL=1/sp.solana.usd;
      if(num(sp['usd-coin']?.usd)>0)rates.USDC=1/sp['usd-coin'].usd;
      const data={base:'USD',rates,fetchedAt:new Date().toISOString(),source:'CoinGecko exchange_rates + simple/price'};
      fxCache={at:Date.now(),data}; return data;
    })().catch(()=>fxCache?.data||null).finally(()=>{fxInFlight=null});
    return fxInFlight;
  }
  async function loadFresh(){
    const market=marketStatus(); let refs={},depth={},refError=null,rateLimited=Date.now()<cooldownUntil;
    if(!rateLimited){
      try{refs=await rwaReferences()}
      catch(e){refError=String(e.message||e); rateLimited=e.status===429}
    }
    // Depth and pools run together in Analyst mode; a cold judge visit should
    // not wait for them one after another. Keyless public mode stays sequential.
    const fxPromise=rateLimited?Promise.resolve(fxCache?.data||null):loadFx();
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
      if(!KEY&&!rateLimited) await new Promise(r=>setTimeout(r,publicPaceMs));
    }
    const data={generatedAt:new Date().toISOString(),mode:KEY?'coingecko_analyst':'public_geckoterminal',market,assets,fx:await fxPromise,refError,rateLimited,cooldownUntil:cooldownUntil?new Date(cooldownUntil).toISOString():null,attribution:'Data by CoinGecko API; Solana onchain pool data via GeckoTerminal'};
    cache={at:Date.now(),data}; return data;
  }
  async function load(){
    if(cache&&Date.now()-cache.at<CACHE_MS) return cache.data;
    if(Date.now()<cooldownUntil&&cache) return cache.data;
    inFlight??=loadFresh().finally(()=>{inFlight=null});
    return inFlight;
  }
  async function handle(pathname,searchParams=new URLSearchParams()){
    if(pathname==='/api/health') return {statusCode:200,headers:{'content-type':'application/json'},body:JSON.stringify({ok:true,mode:KEY?'analyst':'public'})};
    if(pathname==='/api/assets') return {statusCode:200,headers:{'content-type':'application/json','cache-control':'public, max-age=30'},body:JSON.stringify(await load())};
    if(pathname==='/api/chart'){
      const r=await loadChart(searchParams.get('asset')||'',searchParams.get('range')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':'public, max-age=60'},body:JSON.stringify(r.body)};
    }
    return null;
  }
  return {mode:KEY?'analyst':'public',handle};
}

// Web-platform Request/Response adapter used by the Netlify Function.
export function createWebHandler(api){
  return async request=>{
    if(request.method!=='GET'){
      return new Response(JSON.stringify({error:'method not allowed'}),{status:405,headers:{'content-type':'application/json',allow:'GET'}});
    }
    try{
      const u=new URL(request.url), result=await api.handle(u.pathname,u.searchParams);
      return result
        ? new Response(result.body,{status:result.statusCode,headers:result.headers})
        : new Response(JSON.stringify({error:'not found'}),{status:404,headers:{'content-type':'application/json'}});
    }catch{
      // Do not echo upstream or runtime details to the client.
      return new Response(JSON.stringify({error:'internal error'}),{status:500,headers:{'content-type':'application/json'}});
    }
  };
}
