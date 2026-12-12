import {ASSETS,marketStatus,num,summarizePools,summarizeVenues,summarizeChart,summarizeCandles,validSolanaAddress} from './lib.mjs';

// Server-side API shared by the local Node server and the Netlify Function.
// The CoinGecko key is supplied by the host environment, used only in
// upstream request headers here, and never included in a response.
export function createApi({key='',fetchImpl=fetch,publicPaceMs=2500}={}){
  const KEY=key;
  const CACHE_MS=120000, DEPTH_CACHE_MS=30*60000;
  let cache=null, inFlight=null, cooldownUntil=0;
  let depthCache=null, depthInFlight=null; // tickers + 30-day chart, slower-moving
  let refsCache=null, fxCache=null, fxInFlight=null, contextCache=null, contextInFlight=null, overviewCache=null, overviewInFlight=null;
  const chartCache=new Map(), chartInFlight=new Map();
  // CoinGecko RWA market_chart: days is any integer or "max"; 1 day is
  // 5-minutely, 2-90 days hourly, above 90 daily. Stock/ETF history starts
  // 2025-07-01 at the earliest, so every response carries its real from/to
  // and the client labels shorter histories honestly. Ranges are fetched
  // lazily, one asset at a time, never all ranges for all assets.
  // 30m/1h/6h are honest slices of that same 5-minutely 1-day response,
  // cut by timestamp on the server. Too few real points (a sparse or
  // hourly response) means no chart, never interpolated filler.
  const CHART_RANGES={'30m':{days:'1',cacheMs:5*60000,sliceMs:30*60000},'1h':{days:'1',cacheMs:5*60000,sliceMs:3600000},'6h':{days:'1',cacheMs:5*60000,sliceMs:6*3600000},'24h':{days:'1',cacheMs:5*60000},'7d':{days:'7',cacheMs:30*60000},'30d':{days:'30',cacheMs:30*60000},'90d':{days:'90',cacheMs:30*60000},'1y':{days:'365',cacheMs:6*3600000},all:{days:'max',cacheMs:6*3600000}};
  const candleCache=new Map(), candleInFlight=new Map(), newsCache=new Map(), newsInFlight=new Map(), activityCache=new Map(), activityInFlight=new Map();
  // Official token OHLCV intervals (minute 1/5/15, hour 1/4/12, day 1).
  // Modest limits: enough candles to read, one lazy call per asset/interval.
  const CANDLE_INTERVALS={'1m':{tf:'minute',agg:1,limit:180,cacheMs:60000},'5m':{tf:'minute',agg:5,limit:200,cacheMs:120000},'15m':{tf:'minute',agg:15,limit:192,cacheMs:180000},'1h':{tf:'hour',agg:1,limit:168,cacheMs:300000},'4h':{tf:'hour',agg:4,limit:180,cacheMs:600000},'12h':{tf:'hour',agg:12,limit:180,cacheMs:900000},'1d':{tf:'day',agg:1,limit:200,cacheMs:3600000}};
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
            entry.chart=summarizeChart(c.tokenized_prices,c.tokenized_total_volumes);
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
        let prices=c.tokenized_prices, volumes=c.tokenized_total_volumes;
        if(spec.sliceMs&&Array.isArray(prices)&&prices.length){
          const end=Math.max(...prices.map(p=>p[0])), from=end-spec.sliceMs;
          prices=prices.filter(p=>p[0]>=from);
          volumes=(Array.isArray(volumes)?volumes:[]).filter(p=>p[0]>=from);
        }
        const chart=summarizeChart(prices,volumes,spec.sliceMs?4:8);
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

  async function loadCandles(assetId,interval){
    const spec=CANDLE_INTERVALS[interval], asset=ASSETS.find(a=>a.id===assetId);
    if(!spec||!asset) return {statusCode:400,body:{error:'unknown asset or interval'}};
    if(!KEY) return {statusCode:503,body:{error:'candles need the CoinGecko Analyst server mode'}};
    const cacheKey=assetId+':'+interval, hit=candleCache.get(cacheKey);
    if(hit&&Date.now()-hit.at<spec.cacheMs) return {statusCode:200,body:hit.data};
    if(!candleInFlight.has(cacheKey)){
      candleInFlight.set(cacheKey,(async()=>{
        const q=new URLSearchParams({aggregate:String(spec.agg),limit:String(spec.limit),currency:'usd'});
        const d=await getJSON(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/${asset.mint}/ohlcv/${spec.tf}?${q}`,{'x-cg-pro-api-key':KEY});
        const chart=summarizeCandles(d.data?.attributes?.ohlcv_list);
        if(!chart) return null;
        const data={asset:assetId,interval,chart,
          source:'coingecko_onchain_token_ohlcv_most_liquid_pool',
          base:d.meta?.base?.symbol||asset.token,quote:d.meta?.quote?.symbol||'USD',
          fetchedAt:new Date().toISOString()};
        candleCache.set(cacheKey,{at:Date.now(),data}); return data;
      })().finally(()=>candleInFlight.delete(cacheKey)));
    }
    try{
      const data=await candleInFlight.get(cacheKey);
      return data?{statusCode:200,body:data}:{statusCode:404,body:{error:'too few real candles for this asset and interval'}};
    }catch(e){
      const old=candleCache.get(cacheKey);
      if(old) return {statusCode:200,body:{...old.data,stale:true}};
      return {statusCode:e.status===429?429:502,body:{error:'candle data unavailable right now'}};
    }
  }

  // Real CoinGecko /news headlines, original titles only: no sentiment, no
  // summary, no prediction. Solana-tagged and plainly RWA/tokenized-stock
  // headlines come first (and are labelled that way in the UI), then the
  // latest crypto headlines so the section is never empty or falsely
  // "relevant". CoinGecko has no economic calendar; nothing is scraped.
  const NEWS_LANGS=['en','id','es','pt','vi','fr'];
  const NEWS_KEYWORDS=/\b(rwa|tokeni[sz]ed|tokeniza\w*|xstocks?|stock tokens?|saham token|acciones tokenizadas|ações tokenizadas|cổ phiếu token|solana)\b/i;
  async function loadNews(lang){
    if(!NEWS_LANGS.includes(lang)) return {statusCode:400,body:{error:'unknown language'}};
    if(!KEY) return {statusCode:503,body:{error:'news needs the CoinGecko Analyst server mode'}};
    const hit=newsCache.get(lang);
    if(hit&&Date.now()-hit.at<30*60000) return {statusCode:200,body:hit.data};
    if(!newsInFlight.has(lang)){
      newsInFlight.set(lang,(async()=>{
        const head={'x-cg-pro-api-key':KEY};
        const [general,solana]=await Promise.all([
          getJSON(`https://pro-api.coingecko.com/api/v3/news?language=${lang}&per_page=20&type=news`,head),
          getJSON(`https://pro-api.coingecko.com/api/v3/news?language=${lang}&per_page=10&type=news&coin_id=solana`,head).catch(()=>[])]);
        const text=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n):'';
        const httpsUrl=(s,hostOk)=>{try{const u=new URL(s);
          return u.protocol==='https:'&&(!hostOk||hostOk(u.hostname))?u.href:null}catch{return null}};
        const seen=new Set(), items=[];
        for(const a of [...(Array.isArray(solana)?solana:[]),...(Array.isArray(general)?general:[])]){
          const url=httpsUrl(a?.url), title=text(a?.title,220), at=Date.parse(a?.posted_at);
          if(!url||!title||!Number.isFinite(at)||seen.has(url)) continue;
          seen.add(url);
          items.push({title,url,source:text(a.source_name,60)||'CoinGecko',
            postedAt:new Date(at).toISOString(),
            image:httpsUrl(a.image,h=>h==='coingecko.com'||h.endsWith('.coingecko.com')),
            relevant:(a.related_coin_ids||[]).includes('solana')||NEWS_KEYWORDS.test(title),
            relatedCoinIds:(Array.isArray(a.related_coin_ids)?a.related_coin_ids:[])
              .filter(x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(x)).slice(0,12)});
        }
        items.sort((x,y)=>(y.relevant-x.relevant)||(Date.parse(y.postedAt)-Date.parse(x.postedAt)));
        const data={lang,items:items.slice(0,8),fetchedAt:new Date().toISOString(),
          source:'CoinGecko /news (original headlines; Solana/RWA first, then latest crypto)'};
        newsCache.set(lang,{at:Date.now(),data}); return data;
      })().finally(()=>newsInFlight.delete(lang)));
    }
    try{ return {statusCode:200,body:await newsInFlight.get(lang)} }
    catch(e){ const old=newsCache.get(lang);
      if(old) return {statusCode:200,body:{...old.data,stale:true}};
      return {statusCode:e.status===429?429:502,body:{error:'news unavailable right now'}}; }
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
      // The one /exchange_rates call already carries every fiat, crypto and
      // commodity row (BTC-based); keep all of them, converted to per-USD,
      // with CoinGecko's own name/type/unit metadata. No per-currency calls.
      const rates={USD:1}, meta={};
      const clean=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n):'';
      for(const [key,row] of Object.entries(rows)){
        const code=String(key).toUpperCase(), v=num(row?.value);
        if(!/^[A-Z0-9]{2,10}$/.test(code)||!(v>0)) continue;
        rates[code]=code==='USD'?1:v/usd;
        meta[code]={name:clean(row.name,60)||code,
          type:['fiat','crypto','commodity'].includes(row.type)?row.type:'crypto',
          unit:clean(row.unit,12)||code};
      }
      if(num(sp.solana?.usd)>0){rates.SOL=1/sp.solana.usd;meta.SOL??={name:'Solana',type:'crypto',unit:'SOL'}}
      if(num(sp['usd-coin']?.usd)>0){rates.USDC=1/sp['usd-coin'].usd;meta.USDC={name:'USD Coin',type:'crypto',unit:'USDC'}}
      meta.USD??={name:'US Dollar',type:'fiat',unit:'$'};
      const data={base:'USD',rates,meta,fetchedAt:new Date().toISOString(),source:'CoinGecko exchange_rates (all rows) + simple/price for SOL/USDC'};
      fxCache={at:Date.now(),data}; return data;
    })().catch(()=>fxCache?.data||null).finally(()=>{fxInFlight=null});
    return fxInFlight;
  }

  // Market context only, never verdict assets: CoinGecko's top 50 by market
  // cap in its own order, one /coins/markets call
  // cached two minutes (fields verified live 2026-12-12). No chart, no
  // detail page, no Bell Weather light; the UI labels the API update time
  // instead of pretending to be a per-second ticker.
  const STABLE_IDS=new Set(['tether','usd-coin','usds','ethena-usde','dai','binance-usd','first-digital-usd','paypal-usd','usdd','true-usd','frax','usdt0','blackrock-usd-institutional-digital-liquidity-fund','ondo-us-dollar-yield','superstate-short-duration-us-government-securities-fund-ustb','gho','crvusd','usdb','mountain-protocol-usdm','usd0','ausd','rlusd','usdg','usdy']);
  const STABLE_SYMBOLS=new Set(['USDT','USDC','USDS','USDE','DAI','BUSD','FDUSD','PYUSD','USDD','TUSD','FRAX','USDT0','BUIDL','USDY','USTB','GHO','CRVUSD','USDB','USDM','USD0','AUSD','RLUSD','USDG']);
  async function loadContext(){
    if(!KEY) return null;
    if(contextCache&&Date.now()-contextCache.at<CACHE_MS) return contextCache.data;
    contextInFlight??=(async()=>{
      // One call feeds both surfaces: the Market "Top crypto" segment (the
      // API's own top 50, stablecoins included, as CoinGecko ranks them)
      // and the Today strip (first 10 non-stablecoins with a real 24h).
      const q=new URLSearchParams({vs_currency:'usd',order:'market_cap_desc',per_page:'50',page:'1',sparkline:'true',price_change_percentage:'1h,24h,7d'});
      const rows=await getJSON(`https://pro-api.coingecko.com/api/v3/coins/markets?${q}`,{'x-cg-pro-api-key':KEY});
      const clean=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n):'';
      const logo=v=>{try{const u=new URL(v);
        return u.protocol==='https:'&&u.hostname==='coin-images.coingecko.com'?u.href:null}catch{return null}};
      const crypto=[];
      for(const c of Array.isArray(rows)?rows:[]){
        const id=clean(c?.id,80), symbol=clean(c?.symbol,16).toUpperCase(), name=clean(c?.name,60);
        const price=num(c?.current_price);
        if(!/^[a-z0-9][a-z0-9-]*$/.test(id)||!symbol||!name||!(price>0)) continue;
        const at=Date.parse(c.last_updated);
        const spark=(Array.isArray(c.sparkline_in_7d?.price)?c.sparkline_in_7d.price:[])
          .map(num).filter(v=>v>0);
        crypto.push({rank:num(c.market_cap_rank),id,symbol,name,price,
          change1h:num(c.price_change_percentage_1h_in_currency),
          change24h:num(c.price_change_percentage_24h_in_currency??c.price_change_percentage_24h),
          change7d:num(c.price_change_percentage_7d_in_currency),
          marketCap:num(c.market_cap),volume24h:num(c.total_volume),
          // Real 7-day points, thinned for payload size, never smoothed.
          sparkline7d:spark.filter((_,i)=>i%4===0||i===spark.length-1),
          image:logo(c.image),url:`https://www.coingecko.com/en/coins/${id}`,
          updatedAt:Number.isFinite(at)?new Date(at).toISOString():null});
      }
      if(!crypto.length) return contextCache?.data||null;
      // A row with no 24h field (e.g. Figure Heloc on 2026-12-12) stays in
      // the crypto table with a dash, but never enters the strip.
      const items=crypto
        .filter(c=>c.change24h!=null&&!STABLE_IDS.has(c.id)&&!STABLE_SYMBOLS.has(c.symbol))
        .slice(0,10)
        .map(({rank,symbol,name,price,change24h,image,updatedAt})=>({rank,symbol,name,price,change24h,image,updatedAt}));
      const updatedAt=crypto.map(x=>x.updatedAt).filter(Boolean).sort().at(-1)||null;
      const data={items,crypto,updatedAt,fetchedAt:new Date().toISOString(),
        source:'CoinGecko /coins/markets top 50 (market-cap order; strip = first 10 non-stablecoins, context only)'};
      contextCache={at:Date.now(),data}; return data;
    })().catch(()=>contextCache?.data||null).finally(()=>{contextInFlight=null});
    return contextInFlight;
  }

  // Global crypto context (Analyst): /global plus the Analyst+ historical
  // market-cap chart, 30 daily points, cached 15 minutes because neither
  // moves like a pool. Verified live 2026-12-12. A failure returns the last
  // good copy or null; the verdict never depends on this.
  async function loadOverview(){
    if(!KEY) return null;
    if(overviewCache&&Date.now()-overviewCache.at<15*60000) return overviewCache.data;
    overviewInFlight??=(async()=>{
      const head={'x-cg-pro-api-key':KEY};
      const [g,chart,fearChart,trend,gl,deriv]=await Promise.all([
        getJSON('https://pro-api.coingecko.com/api/v3/global',head),
        getJSON('https://pro-api.coingecko.com/api/v3/global/market_cap_chart?days=30&vs_currency=usd',head).catch(()=>null),
        // Both verified live 200 on the Analyst key 2026-12-12. Context
        // only: CoinGecko's own trending searches and Fear & Greed index,
        // never a Bell Weather verdict, signal or forecast.
        getJSON('https://pro-api.coingecko.com/api/v3/global/fear_and_greed_chart?days=30',head).catch(()=>null),
        getJSON('https://pro-api.coingecko.com/api/v3/search/trending',head).catch(()=>null),
        // Official gainers/losers and a derivatives context line, both
        // verified live 200 2026-12-12, same 15-minute overview cache.
        getJSON('https://pro-api.coingecko.com/api/v3/coins/top_gainers_losers?vs_currency=usd&duration=24h&top_coins=300',head).catch(()=>null),
        getJSON('https://pro-api.coingecko.com/api/v3/derivatives?include_tickers=unexpired',head).catch(()=>null)]);
      const d=g?.data||{}, points=v=>(Array.isArray(v)?v:[])
        .filter(x=>Array.isArray(x)&&Number.isFinite(x[0])&&num(x[1])>0)
        .map(x=>[x[0],num(x[1])]);
      const marketCap=num(d.total_market_cap?.usd);
      if(!(marketCap>0)) return overviewCache?.data||null;
      const at=num(d.updated_at);
      const clean=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n):'';
      const logo=v=>{try{const u=new URL(v);
        return u.protocol==='https:'&&['coin-images.coingecko.com','assets.coingecko.com'].includes(u.hostname)?u.href:null}catch{return null}};
      const trending=(Array.isArray(trend?.coins)?trend.coins:[]).map(x=>x?.item).filter(Boolean)
        .map(i=>({id:clean(i.id,80),name:clean(i.name,60),symbol:clean(i.symbol,16).toUpperCase(),
          rank:num(i.market_cap_rank),price:num(i.data?.price),
          change24h:num(i.data?.price_change_percentage_24h?.usd),image:logo(i.small||i.thumb)}))
        .filter(i=>/^[a-z0-9][a-z0-9-]*$/.test(i.id)&&i.name&&i.symbol&&i.price>0)
        .map(i=>({...i,url:`https://www.coingecko.com/en/coins/${i.id}`})).slice(0,7);
      const SENT=new Set(['extreme_fear','fear','neutral','greed','extreme_greed']);
      const fearHistory=(Array.isArray(fearChart?.fear_and_greed)?fearChart.fear_and_greed:[])
        .filter(x=>Array.isArray(x)&&Number.isFinite(x[0])&&num(x[1])!=null&&num(x[1])>=0&&num(x[1])<=100)
        .map(x=>[x[0],num(x[1]),SENT.has(x[2])?x[2]:null]);
      const fg=d.fear_and_greed_index||{};
      const fearGreed=num(fg.value)!=null?{value:num(fg.value),
        sentiment:SENT.has(fg.sentiment)?fg.sentiment:null,history:fearHistory}
        :(fearHistory.length?{value:fearHistory.at(-1)[1],sentiment:fearHistory.at(-1)[2],history:fearHistory}:null);
      const glRows=v=>(Array.isArray(v)?v:[]).map(i=>({id:clean(i.id,80),name:clean(i.name,60),
          symbol:clean(i.symbol,16).toUpperCase(),rank:num(i.market_cap_rank),price:num(i.usd),
          change24h:num(i.usd_24h_change),image:logo(i.image)}))
        .filter(i=>/^[a-z0-9][a-z0-9-]*$/.test(i.id)&&i.name&&i.price>0)
        .map(i=>({...i,url:`https://www.coingecko.com/en/coins/${i.id}`})).slice(0,5);
      // Largest-open-interest perpetual per coin, labelled with its venue.
      // Market data only: no signal, no leverage, no trading menu.
      const perp=id=>(Array.isArray(deriv)?deriv:[])
        .filter(x=>x.coin_id===id&&x.contract_type==='perpetual'&&num(x.open_interest)>0)
        .sort((a,b)=>num(b.open_interest)-num(a.open_interest))[0];
      const derivatives=['bitcoin','solana'].map(id=>{const x=perp(id);return x?{coin:id,
        market:clean(x.market,40),symbol:clean(x.symbol,24),fundingRate:num(x.funding_rate),
        openInterest:num(x.open_interest)}:null}).filter(Boolean);
      const data={marketCap,marketCapChange24h:num(d.market_cap_change_percentage_24h_usd),
        volume24h:num(d.total_volume?.usd),
        btcDominance:num(d.market_cap_percentage?.btc),ethDominance:num(d.market_cap_percentage?.eth),
        activeCryptocurrencies:num(d.active_cryptocurrencies),markets:num(d.markets),
        marketCapChart:points(chart?.market_cap_chart?.market_cap),
        volumeChart:points(chart?.market_cap_chart?.volume),
        trending,fearGreed,gainers:glRows(gl?.top_gainers),losers:glRows(gl?.top_losers),derivatives,
        updatedAt:at?new Date(at*1000).toISOString():null,fetchedAt:new Date().toISOString(),
        source:'CoinGecko /global + market_cap_chart + fear_and_greed_chart + /search/trending (context only)'};
      overviewCache={at:Date.now(),data}; return data;
    })().catch(()=>overviewCache?.data||null).finally(()=>{overviewInFlight=null});
    return overviewInFlight;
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
    const contextPromise=rateLimited?Promise.resolve(contextCache?.data||null):loadContext();
    const overviewPromise=rateLimited?Promise.resolve(overviewCache?.data||null):loadOverview();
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
    const fx=await fxPromise, markets=await contextPromise;
    // XAU is the one commodity in the strip because GLDx tracks gold. The
    // /exchange_rates XAU row is "Gold - Troy Ounce" in BTC terms and our
    // fx rate is already XAU per USD, so USD per troy ounce is its honest
    // reciprocal (verified live 2026-12-12: 47570.044 / 12.786). It has no
    // 24h field and is cached with fx, so the UI labels it indicative with
    // its own fetch time. The small FX row below comes from the same
    // conversion rows and is labelled indicative, not a broker feed; there
    // is no forex chart or detail anywhere.
    const gold=fx?.rates?.XAU>0&&fx?.meta?.XAU?.type==='commodity'
      ? {symbol:'XAU',price:1/fx.rates.XAU,indicative:true,fetchedAt:fx.fetchedAt,
         source:'CoinGecko /exchange_rates XAU row (reciprocal, indicative)'}
      : null;
    // fx.rates[X] is X per USD, so USD-quoted majors are reciprocals and
    // USD-base pairs are the rate itself. Pair units never follow the
    // display-currency picker.
    const pairs=fx?[['XAU/USD',gold?.price],['EUR/USD',fx.rates.EUR>0?1/fx.rates.EUR:null],
      ['GBP/USD',fx.rates.GBP>0?1/fx.rates.GBP:null],['USD/JPY',fx.rates.JPY],
      ['AUD/USD',fx.rates.AUD>0?1/fx.rates.AUD:null],['USD/CHF',fx.rates.CHF],
      ['USD/CAD',fx.rates.CAD],['NZD/USD',fx.rates.NZD>0?1/fx.rates.NZD:null],
      ['USD/IDR',fx.rates.IDR]]
      .filter(([,v])=>Number.isFinite(v)&&v>0).map(([pair,value])=>({pair,value})):[];
    const fxContext=pairs.length?{pairs,fetchedAt:fx.fetchedAt,
      source:'CoinGecko /exchange_rates conversion rows (indicative, not a broker feed)'}:null;
    const context=markets?{...markets,gold,fxContext}
      :((gold||fxContext)?{items:[],crypto:[],updatedAt:null,gold,fxContext}:null);
    const data={generatedAt:new Date().toISOString(),mode:KEY?'coingecko_analyst':'public_geckoterminal',market,assets,fx,context,overview:await overviewPromise,refError,rateLimited,cooldownUntil:cooldownUntil?new Date(cooldownUntil).toISOString():null,attribution:'Data by CoinGecko API; Solana onchain pool data via GeckoTerminal'};
    cache={at:Date.now(),data}; return data;
  }
  async function load(){
    if(cache&&Date.now()-cache.at<CACHE_MS) return cache.data;
    if(Date.now()<cooldownUntil&&cache) return cache.data;
    inFlight??=loadFresh().finally(()=>{inFlight=null});
    return inFlight;
  }
  // Read-only holdings for a pasted PUBLIC address: two Solana RPC reads
  // (SPL + Token-2022), filtered to our curated mints. No connect, no signature,
  // no cache and no storage of the address.
  async function loadWallet(raw){
    const address=validSolanaAddress(raw);
    if(!address) return {statusCode:400,body:{error:'not a valid Solana public address'}};
    const programs=['TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA','TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'];
    try{
      const results=await Promise.all(programs.map(async programId=>{
        const r=await fetchImpl('https://api.mainnet-beta.solana.com',{method:'POST',headers:{'content-type':'application/json',accept:'application/json'},signal:AbortSignal.timeout(15000),
          body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getTokenAccountsByOwner',params:[address,{programId},{encoding:'jsonParsed'}]})});
        if(!r.ok) throw new UpstreamError(r.status,'solana-rpc');
        const d=await r.json(); if(d.error) throw new Error('rpc');
        return d.result?.value||[];
      }));
      const byMint=new Map(ASSETS.map(a=>[a.mint,a.id])), holdings={};
      for(const row of results.flat()){
        const info=row.account?.data?.parsed?.info, id=byMint.get(info?.mint); if(!id)continue;
        const ta=info.tokenAmount||{}, ui=(ta.uiAmount!=null?num(ta.uiAmount):null)??(num(ta.amount)!=null&&Number.isFinite(ta.decimals)?Number(ta.amount)/10**ta.decimals:null);
        if(ui>0)holdings[id]=(holdings[id]||0)+ui;
      }
      return {statusCode:200,body:{holdings,checked:ASSETS.length,fetchedAt:new Date().toISOString(),source:'Solana public RPC getTokenAccountsByOwner (read-only)'}};
    }catch(e){ return {statusCode:e.status===429?429:502,body:{error:'Solana RPC unavailable right now'}}; }
  }
  // Lazy per-asset activity (Analyst, verified live 2026-12-12): the main
  // pool's most recent real swap from CoinGecko pool trades, its 24h swap
  // count from the pool row we already hold, and the token holder count
  // from token info. One asset at a time, cached five minutes. A thin pool
  // with no trades (SLVx main pool) says so; nothing is filled in. Top-10
  // distribution is deliberately not shown: issuer/custody wallets make it
  // read as a scare number for beginners.
  async function loadActivity(assetId){
    const asset=ASSETS.find(a=>a.id===assetId);
    if(!asset) return {statusCode:400,body:{error:'unknown asset'}};
    if(!KEY) return {statusCode:503,body:{error:'activity needs the CoinGecko Analyst server mode'}};
    const hit=activityCache.get(assetId);
    if(hit&&Date.now()-hit.at<5*60000) return {statusCode:200,body:hit.data};
    if(!activityInFlight.has(assetId)){
      activityInFlight.set(assetId,(async()=>{
        const row=(await load()).assets.find(a=>a.id===assetId), main=row?.summary?.main;
        if(!main?.address) return null;
        const head={'x-cg-pro-api-key':KEY};
        const [tr,info,hc]=await Promise.all([
          getJSON(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/pools/${encodeURIComponent(main.address)}/trades`,head).catch(e=>{if(e.status===429)throw e;return null}),
          getJSON(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/${asset.mint}/info`,head).catch(e=>{if(e.status===429)throw e;return null}),
          getJSON(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/${asset.mint}/holders_chart`,head).catch(()=>null)]);
        const rows=(Array.isArray(tr?.data)?tr.data:[]).map(x=>x.attributes||{})
          .filter(q=>!q.is_anomalous&&num(q.volume_in_usd)>0&&Number.isFinite(Date.parse(q.block_timestamp)))
          .sort((a,b)=>Date.parse(b.block_timestamp)-Date.parse(a.block_timestamp));
        const tx=main.transactions24h||{};
        const holders=info?.data?.attributes?.holders||null;
        const data={asset:assetId,pool:main.address,
          swaps24h:(num(tx.buys)||0)+(num(tx.sells)||0),buys24h:num(tx.buys),sells24h:num(tx.sells),
          lastSwap:rows[0]?{kind:['buy','sell'].includes(rows[0].kind)?rows[0].kind:null,
            volumeUsd:num(rows[0].volume_in_usd),at:new Date(rows[0].block_timestamp).toISOString()}:null,
          tradesReturned:rows.length,
          holders:num(holders?.count),holdersUpdatedAt:holders?.last_updated||null,
          // Real holder snapshots, thinned to ~40 points, never smoothed.
          holdersHistory:(()=>{const v=(hc?.data?.attributes?.token_holders_list||[])
            .filter(x=>Array.isArray(x)&&Number.isFinite(Date.parse(x[0]))&&num(x[1])>0)
            .map(x=>[Date.parse(x[0]),num(x[1])]);const st=Math.max(1,Math.floor(v.length/40));
            return v.filter((_,i)=>i%st===0||i===v.length-1)})(),
          source:'CoinGecko onchain pool trades + token info',fetchedAt:new Date().toISOString()};
        activityCache.set(assetId,{at:Date.now(),data}); return data;
      })().finally(()=>activityInFlight.delete(assetId)));
    }
    try{
      const data=await activityInFlight.get(assetId);
      return data?{statusCode:200,body:data}:{statusCode:404,body:{error:'no main pool for this asset right now'}};
    }catch(e){
      const old=activityCache.get(assetId);
      if(old) return {statusCode:200,body:{...old.data,stale:true}};
      return {statusCode:e.status===429?429:502,body:{error:'activity data unavailable right now'}};
    }
  }
  // Official complements, never the CoinGecko core: Jupiter read-only quote
  // (keyless lite API, verified 200 2026-12-12, cached 30s, no transaction)
  // and SEC EDGAR filings (official, cached 6h). Solana RPC already powers
  // the read-only wallet check.
  const quoteCache=new Map(),companyCache=new Map();let secTickers=null;
  async function loadQuote(assetId,amountRaw){
    const asset=ASSETS.find(a=>a.id===assetId),amount=num(amountRaw);
    if(!asset||!(amount>=10&&amount<=100000)) return {statusCode:400,body:{error:'unknown asset or amount'}};
    const key=assetId+':'+amount,hit=quoteCache.get(key);
    if(hit&&Date.now()-hit.at<30000) return {statusCode:200,body:hit.data};
    try{
      const q=new URLSearchParams({inputMint:'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
        outputMint:asset.mint,amount:String(Math.round(amount*1e6)),slippageBps:'50'});
      const j=await getJSON(`https://lite-api.jup.ag/swap/v1/quote?${q}`);
      const out=num(j.outAmount);if(!(out>0)) throw new Error('no route');
      // xStocks tokens use 8 decimals in the quote response scale observed
      // live; derive tokens from outAmount/1e8 and label it a route quote.
      const data={asset:assetId,amountUsd:amount,tokens:out/1e8,
        priceImpactPct:num(j.priceImpactPct),routes:Array.isArray(j.routePlan)?j.routePlan.length:null,
        source:'Jupiter lite quote API (read-only, no transaction)',fetchedAt:new Date().toISOString()};
      quoteCache.set(key,{at:Date.now(),data});return {statusCode:200,body:data};
    }catch{return {statusCode:502,body:{error:'Jupiter quote unavailable right now'}}}
  }
  async function loadCompany(assetId){
    const asset=ASSETS.find(a=>a.id===assetId);
    if(!asset) return {statusCode:400,body:{error:'unknown asset'}};
    const hit=companyCache.get(assetId);
    if(hit&&Date.now()-hit.at<6*3600000) return {statusCode:200,body:hit.data};
    try{
      const head={'user-agent':'BellWeather-LongTail/0.2 (hackathon research)'};
      if(!secTickers||Date.now()-secTickers.at>24*3600000){
        const j=await getJSON('https://www.sec.gov/files/company_tickers.json',head);
        secTickers={at:Date.now(),rows:Object.values(j||{})};}
      const row=secTickers.rows.find(r=>r.ticker===asset.symbol);
      if(!row) return {statusCode:200,body:{asset:assetId,filings:[],source:'SEC EDGAR'}};
      const cik=String(row.cik_str).padStart(10,'0');
      const j=await getJSON(`https://data.sec.gov/submissions/CIK${cik}.json`,head);
      const r=j?.filings?.recent||{};
      const filings=(r.form||[]).map((form,i)=>({form,date:r.filingDate?.[i],
          accession:r.accessionNumber?.[i],doc:r.primaryDocument?.[i]}))
        .filter(f=>['10-K','10-Q','8-K','20-F','6-K'].includes(f.form)&&f.date&&f.accession)
        .slice(0,4).map(f=>({form:f.form,date:f.date,
          url:`https://www.sec.gov/Archives/edgar/data/${Number(cik)}/${String(f.accession).replace(/-/g,'')}/${f.doc||''}`}));
      const data={asset:assetId,company:String(j.name||row.title||'').slice(0,80),filings,
        source:'SEC EDGAR submissions (official)',fetchedAt:new Date().toISOString()};
      companyCache.set(assetId,{at:Date.now(),data});return {statusCode:200,body:data};
    }catch{return {statusCode:502,body:{error:'SEC EDGAR unavailable right now'}}}
  }
  async function handle(pathname,searchParams=new URLSearchParams()){
    if(pathname==='/api/health') return {statusCode:200,headers:{'content-type':'application/json'},body:JSON.stringify({ok:true,mode:KEY?'analyst':'public'})};
    if(pathname==='/api/assets') return {statusCode:200,headers:{'content-type':'application/json','cache-control':'public, max-age=30'},body:JSON.stringify(await load())};
    if(pathname==='/api/chart'){
      const r=await loadChart(searchParams.get('asset')||'',searchParams.get('range')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':'public, max-age=60'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/candles'){
      const r=await loadCandles(searchParams.get('asset')||'',searchParams.get('interval')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':'public, max-age=60'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/news'){
      const r=await loadNews(searchParams.get('lang')||'en');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':'public, max-age=300'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/activity'){
      const r=await loadActivity(searchParams.get('asset')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':'public, max-age=60'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/quote'){
      const r=await loadQuote(searchParams.get('asset')||'',searchParams.get('amount')||'100');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':'public, max-age=30'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/company'){
      const r=await loadCompany(searchParams.get('asset')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':'public, max-age=3600'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/wallet'){
      const r=await loadWallet(searchParams.get('address')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify(r.body)};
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
