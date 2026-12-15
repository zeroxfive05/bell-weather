import {ASSETS,marketStatus,marketBoundaryMs,num,summarizePools,summarizeVenues,summarizeChart,summarizeCandles,validSolanaAddress} from './lib.mjs';
import {createAsk,ASK_MAX_BODY_BYTES} from './ask-core.mjs';
import {CATALOG,CATALOG_AUDIT,catalogPage} from './catalog.mjs';

// Server-side API shared by the local Node server and the Netlify Function.
// The CoinGecko key is supplied by the host environment, used only in
// upstream request headers here, and never included in a response.
export function createApi({key='',fetchImpl=fetch,publicPaceMs=2500,profile=false,
    upstreamConcurrency=12,upstreamTimeoutMs=12000,assetsBudgetMs=25000,
    cloudflareAccountId='',cloudflareAiToken='',cloudflareAiModel='',
    askTimeoutMs=7500,askRateLimit=undefined,askNow=undefined,askContextProvider=null,
    legacyRoutes=false,rateLimits={},rateNow=Date.now,
    upstreamQueueLimit=240,upstreamQueueTimeoutMs=20000}={}){
  const KEY=key;
  // Owl AI AI (POST /api/ask) lives in ask-core.mjs: its own Cloudflare
  // credentials, rate limit and timeout, so it can never spend the
  // CoinGecko lane or cooldown above. Unconfigured means an honest 503.
  const ask=createAsk({accountId:cloudflareAccountId,token:cloudflareAiToken,
    model:cloudflareAiModel,fetchImpl,timeoutMs:askTimeoutMs,rateLimit:askRateLimit,now:askNow,
    contextProvider:askContextProvider||(async assetId=>{const d=await load();
      const row=a=>a.summary?{id:a.id,name:a.name,token:a.token,type:a.type,
        mainPoolPrice:a.summary.main.price,change24h:a.summary.main.change24h,
        owlScore:a.summary.points+'/7',verdict:a.summary.verdict,
        comparisonPrice:a.summary.referencePrice,comparisonUpdatedAt:a.rwa?.lastUpdated||null,
        comparisonGapPct:a.summary.deviationPct,poolSpreadPct:a.summary.spreadPct,
        mainPoolReserveUsd:a.summary.main.reserve,stale:!!a.stale,
        liquidityUsd:a.summary.totalReserve,volume24hUsd:a.summary.volume24h,
        pools:a.summary.pools.length}:null;
      const sel=assetId?d.assets.find(a=>a.id===assetId):null;
      if(assetId&&!sel) return null;
      // App and session facts are server data too, so a concept answer
      // never needs a remembered number (Gate20 Owl free).
      return {generatedAt:d.generatedAt,mode:d.mode,usMarketOpen:!!d.market?.open,
        usMarket:{open:!!d.market?.open,regularHours:d.market?.regularHours||null,
          closeTime:d.market?.closeTime||null,holiday:!!d.market?.holiday,
          earlyClose:!!d.market?.earlyClose,newYorkTime:d.market?.newYorkTime||null},
        app:{name:'Owl Assistant',checks:7,
          owlScore:'Seven transparent checks: comparison gap, money in the main pool, agreement between pools used, and whether the US market is open. A closed market cannot reach the full score.',
          features:'Check a Solana stock/ETF token, amount simulator (paper estimate, not a quote or order), watchlist and pins in this browser only, read-only public-address wallet check with no connect or signature, official US agenda, Learn, language/currency/theme settings.',
          limits:'TickerOwl sells nothing, has no account or login, never trades for the user, and gives no prediction or advice.'},
        source:'CoinGecko API and GeckoTerminal via TickerOwl server',
        note:'Token price on Solana pools; comparison price is CoinGecko RWA aggregate across all issuers of the stock or ETF, not this token alone and not the current US share price.',
        selected:sel?row(sel):null,assets:d.assets.map(row).filter(Boolean)}})});
  // Decision data is separate from depth (fresh-check 2026-12-15): the
  // pool snapshot and the CoinGecko RWA reference used to score it are
  // short-lived; only tickers/30-day chart depth stays at 30 minutes.
  // Measured 2026-12-15: /rwas/markets itself answers with a 30-second
  // upstream cache header and a last_updated 81-99s old, so a 30s server
  // copy loses nothing the upstream would give, and the UI shows that
  // timestamp instead of pretending to be a live share price.
  const CACHE_MS=60000, REF_CACHE_MS=30000, DEPTH_CACHE_MS=30*60000;
  let cache=null, inFlight=null, cooldownUntil=0, degradedStreak=0;
  let depthCache=null, depthInFlight=null; // tickers + 30-day chart, slower-moving
  let refsCache=null, refsInFlight=null, fxCache=null, fxInFlight=null, contextCache=null, contextInFlight=null, overviewCache=null, overviewInFlight=null;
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
  // CoinGecko API Terms 6.1 says cached Data should be refreshed at least
  // every 24 hours. A warm instance can outlive that, so no CoinGecko copy
  // -- stale fallback or image -- is served at or past 24 hours old; the
  // honest empty/error state that already exists takes its place.
  const DAY_MS=24*3600000;
  const withinDay=c=>c&&Number.isFinite(c.at)&&Date.now()-c.at<DAY_MS?c:null;
  const dayData=(c,fallback=null)=>withinDay(c)?.data??fallback;
  const lastGoodRow=id=>{const r=lastGood.get(id);
    return r&&Date.now()-(Date.parse(r.fetchedAt||'')||0)<DAY_MS?r:null};
  // Lazy catalog assets get the same per-asset detail endpoints as the core
  // (chart/candles/activity/quote/company); only /api/assets stays core-only
  // so a cold load never preloads the catalog.
  const anyAsset=id=>ASSETS.find(a=>a.id===id)||CATALOG.find(a=>a.id===id);
  // Warm-instance abuse brake (not a global quota): adapters always pass a
  // client ip, direct unit calls without one stay unlimited. Limits are per
  // minute and deliberately above one judge's normal page use; wallet and
  // quote are tighter because each miss can spend uncached upstream work.
  const RATE_LIMITS={wallet:20,quote:30,check:30,expensive:300,read:600,img:1200,
    walletPages:100,walletPagesGlobal:200,...rateLimits};
  const rateBuckets=new Map();
  function rateLimited(pathname,ip){
    if(!ip||!pathname.startsWith('/api/')||pathname==='/api/health'||pathname==='/api/ask') return 0; // QA-W: non-API paths are not rate limited
    const kind=pathname==='/api/wallet'?'wallet':pathname==='/api/quote'?'quote':pathname==='/api/check'?'check'
      :pathname==='/api/img'?'img':['/api/assets','/api/news'].includes(pathname)?'read':'expensive';
    const limit=RATE_LIMITS[kind]; if(!(limit>0)) return 0;
    const now=rateNow(),key=kind+':'+ip; let b=rateBuckets.get(key);
    if(!b||now-b.at>=60000){b={at:now,n:0};rateBuckets.set(key,b)}
    if(rateBuckets.size>5000) for(const [k,v] of rateBuckets){if(now-v.at>=60000)rateBuckets.delete(k);if(rateBuckets.size<=4000)break}
    b.n++; return b.n>limit?Math.max(1,Math.ceil((b.at+60000-now)/1000)):0;
  }

  class UpstreamError extends Error {
    constructor(status,pathname,retryAfter=null){
      super(`Upstream ${status} ${pathname}`);
      this.status=status; this.retryAfter=retryAfter; this.pathname=pathname;
    }
  }
  // True only for a CoinGecko/GeckoTerminal 429 or this instance's
  // cooldown from one (the cooldown is set nowhere else). The local
  // upstream lane rejecting a full/timed-out queue is also HTTP 429 to
  // the caller, but it is NOT an upstream rate limit and must never be
  // reported as one: an audit hard stop has to mean the provider said
  // no, not that this instance was busy. Boolean only -- no upstream
  // body, header, key or error text ever rides along.
  const upstreamRateLimited=e=>e?.status===429&&e.pathname!=='/upstream-queue';
  // One bounded lane for every CoinGecko/GeckoTerminal call. A cold
  // /api/assets needs 72 upstream calls (2 references, 20 pools, 40 depth,
  // 2 fx, 1 context, 7 overview); firing 34 at once measured SLOWER than a
  // bounded lane on 2026-12-13 (the whole burst took ~7s per call while
  // later 4-wide calls took 0.3-0.6s) and is rude to a 500 RPM Analyst key
  // besides. Eight at a time keeps a cold load at 72 calls total, queued
  // FIFO so the verdict core submitted first also starts first.
  const CORE_LIMIT=Math.max(1,upstreamConcurrency|0);
  let coreRunning=0; const coreQueue=[];
  async function withCoreSlot(fn){
    if(coreRunning>=CORE_LIMIT){
      // Reject fast instead of queueing without bound. 240 still leaves room
      // for a cold snapshot (72 calls) plus concurrent detail/catalog work.
      if(coreQueue.length>=Math.max(0,upstreamQueueLimit|0)) throw new UpstreamError(429,'/upstream-queue');
      await new Promise((resolve,reject)=>{
        const entry={resolve,timer:null};
        entry.timer=setTimeout(()=>{
          const i=coreQueue.indexOf(entry); if(i>=0) coreQueue.splice(i,1);
          reject(new UpstreamError(429,'/upstream-queue'));
        },Math.max(1,upstreamQueueTimeoutMs));
        coreQueue.push(entry);
      }); // slot handed over on wake
    } else coreRunning++;
    try{ return await fn() }
    finally{ const next=coreQueue.shift(); if(next){clearTimeout(next.timer);next.resolve()} else coreRunning-- }
  }
  // Soft budget for optional sections: a slow overview/depth must never
  // hold the verdict hostage or push the Function into Netlify's 60-second
  // synchronous limit. The underlying load keeps running and fills its own
  // cache; this response carries the last good copy or nothing, and names
  // the section in `degraded` (fx/context/overview keep their fetch times).
  function within(promise,ms,fallback,onTimeout){
    let timer;
    return Promise.race([promise,
      new Promise(r=>{timer=setTimeout(()=>{onTimeout();r(fallback())},Math.max(0,ms))})])
      .finally(()=>clearTimeout(timer));
  }
  async function getJSON(url,headers={}){
    // The 429 cooldown belongs to CoinGecko/GeckoTerminal only: a rate
    // limit there must not blank the independent Jupiter/SEC complements,
    // and their 429s must not cool down the CoinGecko core either.
    const u=new URL(url), logPath=u.pathname.replace(/\/wallets\/[^/]+/,'/wallets/<address>'), core=/(^|\.)(coingecko\.com|geckoterminal\.com)$/.test(u.hostname);
    if(core&&Date.now()<cooldownUntil) throw new UpstreamError(429,logPath);
    const run=async()=>{
      // Recheck after queueing: a 429 that landed while this call waited
      // must stop it before it fires, not after.
      if(core&&Date.now()<cooldownUntil) throw new UpstreamError(429,logPath);
      const t0=Date.now(); // opt-in profiling logs path+timing only, never headers
      let r; try{ r=await fetchImpl(url,{headers:{accept:'application/json','user-agent':'TickerOwl-LongTail/0.2',...headers},signal:AbortSignal.timeout(upstreamTimeoutMs),redirect:'error'}) }
      catch(e){ if(profile) console.log(`[profile] start=${t0} ms=${Date.now()-t0} status=ERR ${logPath}`); throw e }
      if(!r.ok){
        if(profile) console.log(`[profile] start=${t0} ms=${Date.now()-t0} status=${r.status} ${logPath}`);
        const retry=Number(r.headers.get('retry-after'));
        if(core&&r.status===429) cooldownUntil=Date.now()+(Number.isFinite(retry)&&retry>0?Math.min(retry*1000,15*60000):15*60000);
        throw new UpstreamError(r.status,logPath,Number.isFinite(retry)?retry:null);
      }
      const data=await r.json();
      if(profile) console.log(`[profile] start=${t0} ms=${Date.now()-t0} status=${r.status} ${logPath}`);
      return data;
    };
    return core?withCoreSlot(run):run();
  }
  // Real CoinGecko artwork (coin logos, news photos) is served same-origin
  // through a narrow cache proxy: exactly the two CoinGecko image hosts the
  // API itself returns, https only, no credentials/port, no redirects,
  // raster types only, size-capped. This is not an open proxy; the bytes are
  // the API's own image, never redrawn. One origin also keeps logos working
  // where a browser/network cannot reach the CDN directly (verified locally
  // 2026-12-12: server fetch 200, Chromium tunnel to the CDN failed), and
  // the versioned upstream URLs make long browser/CDN caching safe.
  const IMAGE_HOSTS=new Set(['coin-images.coingecko.com','assets.coingecko.com']);
  const imageUrl=v=>{try{const u=new URL(v);
    return u.protocol==='https:'&&IMAGE_HOSTS.has(u.hostname)&&!u.username&&!u.password&&!u.port?u:null}catch{return null}};
  const cgImage=v=>{const u=imageUrl(v);return u?'/api/img?u='+encodeURIComponent(u.href):null};
  const imageCache=new Map(), imageInFlight=new Map(); // href -> {type,body}; bounded, warm-instance only
  async function loadImage(raw){
    const u=imageUrl(raw||'');
    if(!u) return {statusCode:400,headers:{'content-type':'application/json'},body:JSON.stringify({error:'image host not allowed'})};
    let hit=withinDay(imageCache.get(u.href));
    if(!hit) imageCache.delete(u.href);
    if(!hit&&imageInFlight.has(u.href)) hit=await imageInFlight.get(u.href).catch(()=>null);
    if(!hit){
      const job=(async()=>{
      let r; try{ r=await fetchImpl(u.href,{headers:{accept:'image/png,image/jpeg,image/webp,image/gif,image/avif','user-agent':'TickerOwl-LongTail/0.2'},
        signal:AbortSignal.timeout(15000),redirect:'error'}); }catch{ r=null }
      const type=String(r?.headers?.get('content-type')||'').split(';')[0].trim().toLowerCase();
      if(!r?.ok||!/^image\/(png|jpeg|webp|gif|avif)$/.test(type))
        return null;
      if(Number(r.headers.get('content-length'))>2500000) return null;
      let body;
      if(r.body?.getReader){const rd=r.body.getReader(),parts=[];let n=0;
        for(;;){const {done,value}=await rd.read();if(done)break;n+=value.length;
          if(n>2500000){await rd.cancel().catch(()=>{});return null}parts.push(value)}
        body=new Uint8Array(n);let o=0;for(const x of parts){body.set(x,o);o+=x.length}}
      else body=new Uint8Array(await r.arrayBuffer());
      if(!body.length||body.length>2500000)
        return null;
      const got={type,body,at:Date.now()};
      let cacheBytes=[...imageCache.values()].reduce((n,x)=>n+x.body.length,0);
      while(imageCache.size&&(imageCache.size>=300||cacheBytes+body.length>32*1024*1024)){
        const k=imageCache.keys().next().value;cacheBytes-=imageCache.get(k).body.length;imageCache.delete(k)}
      imageCache.set(u.href,got); return got;
      })();
      imageInFlight.set(u.href,job);
      try{ hit=await job } finally{ imageInFlight.delete(u.href) }
      if(!hit) return {statusCode:502,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify({error:'image unavailable'})};
    }
    const imgSecs=Math.max(0,86400-Math.floor((Date.now()-hit.at)/1000));
    return {statusCode:200,headers:{'content-type':hit.type,'x-content-type-options':'nosniff',
      'content-security-policy':"default-src 'none'; sandbox",'cross-origin-resource-policy':'same-origin',
      // Remaining life, not a fresh day: browser/CDN copy plus warm copy
      // together never pass 24h since CoinGecko served the image; no
      // stale-while-revalidate tail past that line.
      'cache-control':`public, max-age=${imgSecs}, s-maxage=${imgSecs}`,'netlify-cdn-cache-control':`public, durable, s-maxage=${imgSecs}`},body:hit.body};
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
  function refFromRow(r){
    const m=r.tokenized_market_data||{};
    return {id:r.id||null,image:cgImage(typeof r.image==='string'?r.image:(r.image?.large||r.image?.small)),price:num(m.current_price),change24h:num(m.price_change_percentage_24h),change7d:num(m.price_change_percentage_7d_in_currency),high24h:num(m.high_24h),low24h:num(m.low_24h),totalVolume:num(m.total_volume),marketCap:num(m.market_cap),sparkline7d:(Array.isArray(m.sparkline_in_7d?.price)?m.sparkline_in_7d.price:[]).map(num).filter(v=>v>0),lastUpdated:m.last_updated||null};
  }
  async function rwaReferences(){
    if(!KEY) return {};
    if(refsCache&&Date.now()-refsCache.at<REF_CACHE_MS) return refsCache.data;
    refsInFlight??=(async()=>{
    const out={};
    // Stock and ETF rows are independent calls; the bounded upstream lane
    // decides how many actually run at once.
    const pages=await Promise.all(['stock','etf'].map(type=>{
      const symbols=ASSETS.filter(a=>a.type===type).map(a=>a.symbol.toLowerCase()).join(',');
      const q=new URLSearchParams({asset_type:type,symbols,per_page:'250',page:'1',sparkline:'true',price_change_percentage:'24h,7d'});
      return getJSON(`https://pro-api.coingecko.com/api/v3/rwas/markets?${q}`,{'x-cg-pro-api-key':KEY});
    }));
    for(const rows of pages){
      for(const r of Array.isArray(rows)?rows:[]){
        out[String(r.symbol||'').toUpperCase()]=refFromRow(r);
      }
    }
    if(Object.keys(out).length) refsCache={at:Date.now(),data:out};
    return out;
    })().finally(()=>{refsInFlight=null});
    return refsInFlight;
  }
  // Depth layer (Analyst only, verified live 2026-12-12): RWA tickers across
  // venues/chains and the 30-day aggregated token chart. Cached far longer than
  // pools; a failure here never takes the main verdict down.
  async function loadDepth(refs){
    if(!KEY) return {};
    if(depthCache&&Date.now()-depthCache.at<DEPTH_CACHE_MS) return depthCache.data;
    depthInFlight??=(async()=>{
      const out={};
      // All 40 calls are independent; submit them flat and let the bounded
      // upstream lane pace them. The old 4 workers each ran tickers then
      // chart in series, so the last asset waited ten sequential rounds.
      await Promise.all(ASSETS.filter(a=>refs[a.symbol]?.id).map(async a=>{
        const id=refs[a.symbol].id, entry={venues:null,chart:null};
        out[a.id]=entry;
        await Promise.all([
          getJSON(`https://pro-api.coingecko.com/api/v3/rwas/${id}/tickers`,{'x-cg-pro-api-key':KEY})
            .then(t=>{const v=summarizeVenues(t.tickers,refs[a.symbol].price);entry.venues=v?{...v,fetchedAt:new Date().toISOString()}:null})
            .catch(e=>{if(e.status===429)throw e}),
          getJSON(`https://pro-api.coingecko.com/api/v3/rwas/${id}/market_chart?days=30`,{'x-cg-pro-api-key':KEY})
            .then(c=>{const ch=summarizeChart(c.tokenized_prices,c.tokenized_total_volumes);
            entry.chart=ch?{...ch,assetId:a.id,range:'30d'}:null})
            .catch(e=>{if(e.status===429)throw e})]);
      }));
      depthCache={at:Date.now(),data:out}; return out;
    })().finally(()=>{depthInFlight=null});
    return depthInFlight;
  }
  async function loadChart(assetId,range){
    const spec=Object.hasOwn(CHART_RANGES,range||'')?CHART_RANGES[range]:null, asset=anyAsset(assetId);
    if(!spec||!asset) return {statusCode:400,body:{error:'unknown asset or range'}};
    if(!KEY) return {statusCode:503,body:{error:'chart ranges need the CoinGecko Analyst server mode'}};
    const cacheKey=assetId+':'+range, hit=chartCache.get(cacheKey);
    if(hit&&Date.now()-hit.at<spec.cacheMs) return {statusCode:200,body:{...hit.data,rateLimited:false}};
    if(!chartInFlight.has(cacheKey)){
      chartInFlight.set(cacheKey,(async()=>{
        const core=ASSETS.some(a=>a.id===asset.id);
        const refs=core?await rwaReferences():await catalogRefs([asset]), id=refs[asset.symbol]?.id;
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
        const data={asset:assetId,range,requestedDays:spec.days,chart:{...chart,assetId,range},fetchedAt:new Date().toISOString()};
        chartCache.set(cacheKey,{at:Date.now(),data}); return data;
      })().finally(()=>chartInFlight.delete(cacheKey)));
    }
    try{
      const data=await chartInFlight.get(cacheKey);
      return data?{statusCode:200,body:{...data,rateLimited:false}}:{statusCode:404,body:{error:'no chart history for this asset and range'}};
    }catch(e){
      const old=withinDay(chartCache.get(cacheKey));
      // A stale copy stays useful to a reader, but it must say WHY the
      // refresh failed: stale+rateLimited is a provider 429 an audit
      // hard-stops on, stale alone is an ordinary hiccup.
      if(old) return {statusCode:200,body:{...old.data,stale:true,rateLimited:upstreamRateLimited(e)}};
      return {statusCode:e.status===429?429:502,body:{error:'chart data unavailable right now',rateLimited:upstreamRateLimited(e)}};
    }
  }

  async function loadCandles(assetId,interval){
    const spec=Object.hasOwn(CANDLE_INTERVALS,interval||'')?CANDLE_INTERVALS[interval]:null, asset=anyAsset(assetId);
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
        const data={asset:assetId,interval,chart:{...chart,assetId,interval},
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
      const old=withinDay(candleCache.get(cacheKey));
      if(old) return {statusCode:200,body:{...old.data,stale:true}};
      return {statusCode:e.status===429?429:502,body:{error:'candle data unavailable right now'}};
    }
  }

  // Real CoinGecko /news headlines, original titles only: no sentiment, no
  // summary, no prediction. Solana-tagged and plainly RWA/tokenized-stock
  // headlines come first (and are labelled that way in the UI), then the
  // latest crypto headlines so the section is never empty or falsely
  // "relevant". CoinGecko has no economic calendar; nothing is scraped.
  const NEWS_LANGS=['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th']; // all official CoinGecko /news codes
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
        const seen=new Set(), items=[], seenStories=[];
        const RWA_WORDS=/\b(rwa|tokeni[sz]ed|tokeniza\w*|xstocks?|stock tokens?|saham token|acciones tokenizadas|ações tokenizadas|cổ phiếu token)\b/i;
        // Gate 11: CoinGecko related ids / the coin_id feed can tag a Cardano
        // headline Solana. The visible tag needs Solana/SOL in the headline.
        const SOLANA_WORDS=/(^|[^\p{L}\p{N}])(solana|xsol|sol)(?=$|[^\p{L}\p{N}])/iu;
        const canon=v=>v.replace(/^[^:]{2,28}:\s*/,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
          .toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
        const imgKey=v=>{try{return decodeURIComponent(new URL(v).pathname).split('/').filter(Boolean).slice(-2).join('/').toLowerCase()}catch{return ''}};
        for(const a of [...(Array.isArray(solana)?solana:[]),...(Array.isArray(general)?general:[])]) {
          const url=httpsUrl(a?.url), title=text(a?.title,220), at=Date.parse(a?.posted_at);
          if(!url||!title||!Number.isFinite(at)||at>Date.now()+3600000||seen.has(url)) continue; // a future-dated row would print as "0m ago" at the top
          // The official language parameter is passed above, but CoinGecko's
          // English feed still returned a Chinese Lookonchain headline
          // (seen 2026-12-13). For Latin-script UI languages, drop a title
          // that is substantially another script; never translate/invent.
          if(['en','id','es','pt','vi','fr','tr'].includes(lang)){
            const other=(title.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0e00-\u0e7f\u0900-\u097f\u0400-\u04ff\u0590-\u05ff\u0600-\u06ff\u0370-\u03ff]/g)||[]).length;
            const letters=(title.match(/\p{L}/gu)||[]).length;
            if(other>=3&&letters&&other/letters>0.15) continue;
          }
          const image=cgImage(a.image), ct=canon(title), words=new Set(ct.split(' ').filter(Boolean)), ik=image?imgKey(image):'';
          // Same story syndicated under another publisher: identical canonical
          // headline, or same photo with a largely identical headline. A shared
          // publisher logo alone never drops a different story.
          if(seenStories.some(x=>{const sim=words.size&&x.words.size?[...words].filter(w=>x.words.has(w)).length/Math.max(words.size,x.words.size):0;
            const nums=[...words].filter(w=>/\d/.test(w)&&x.words.has(w));return x.ct===ct||(words.size>=5&&sim>=.58)||(nums.length>=2&&sim>=.38)||(ik&&x.ik===ik&&sim>=.5)})) continue;
          seen.add(url);seenStories.push({ct,words,ik});
          const topics=[...(SOLANA_WORDS.test(title)?['solana']:[]),...(RWA_WORDS.test(title)?['rwa']:[])];
          items.push({title,url,source:text(a.source_name,60)||'CoinGecko',
            postedAt:new Date(at).toISOString(),image,relevant:topics.length>0,topics,
            relatedCoinIds:(Array.isArray(a.related_coin_ids)?a.related_coin_ids:[])
              .filter(x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(x)).slice(0,12)});
        }
        items.sort((x,y)=>(y.relevant-x.relevant)||(Date.parse(y.postedAt)-Date.parse(x.postedAt)));
        const data={lang,items:items.slice(0,12),fetchedAt:new Date().toISOString(),
          source:'CoinGecko /news (original headlines; Solana/RWA first, then latest crypto)'};
        newsCache.set(lang,{at:Date.now(),data}); return data;
      })().finally(()=>newsInFlight.delete(lang)));
    }
    try{ return {statusCode:200,body:await newsInFlight.get(lang)} }
    catch(e){ const old=withinDay(newsCache.get(lang));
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
      if(!usd) return dayData(fxCache);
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
    })().catch(()=>dayData(fxCache)).finally(()=>{fxInFlight=null});
    return fxInFlight;
  }

  // Market context only, never verdict assets: CoinGecko's top 50 by market
  // cap in its own order, one /coins/markets call
  // cached two minutes (fields verified live 2026-12-12). No chart, no
  // TickerOwl light; rows open our own coin page (below), and the UI labels the API update time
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
      const q=new URLSearchParams({vs_currency:'usd',order:'market_cap_desc',per_page:'100',page:'1',sparkline:'true',price_change_percentage:'1h,24h,7d'});
      const rows=await getJSON(`https://pro-api.coingecko.com/api/v3/coins/markets?${q}`,{'x-cg-pro-api-key':KEY});
      const clean=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n):'';
      const logo=cgImage;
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
          marketCap:num(c.market_cap),volume24h:num(c.total_volume),circulatingSupply:num(c.circulating_supply),stable:STABLE_IDS.has(id)||STABLE_SYMBOLS.has(symbol),
          // Real 7-day points, thinned for payload size, never smoothed.
          sparkline7d:spark.filter((_,i)=>i%4===0||i===spark.length-1),
          image:logo(c.image),url:`https://www.coingecko.com/en/coins/${id}`,
          updatedAt:Number.isFinite(at)?new Date(at).toISOString():null});
      }
      if(!crypto.length) return dayData(contextCache);
      // A row with no 24h field (e.g. Figure Heloc on 2026-12-12) stays in
      // the crypto table with a dash, but never enters the strip.
      const items=crypto
        .filter(c=>c.change24h!=null&&!STABLE_IDS.has(c.id)&&!STABLE_SYMBOLS.has(c.symbol))
        .slice(0,10)
        .map(({rank,id,symbol,name,price,change24h,image,updatedAt})=>({rank,id,symbol,name,price,change24h,image,updatedAt}));
      const updatedAt=crypto.map(x=>x.updatedAt).filter(Boolean).sort().at(-1)||null;
      const data={items,crypto,updatedAt,fetchedAt:new Date().toISOString(),
        source:'CoinGecko /coins/markets top 100 (market-cap order; strip = first 10 non-stablecoins, context only)'};
      contextCache={at:Date.now(),data}; return data;
    })().catch(()=>dayData(contextCache)).finally(()=>{contextInFlight=null});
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
      const [g,chart,fearChart,trend,gl,deriv,newCoinsRaw]=await Promise.all([
        getJSON('https://pro-api.coingecko.com/api/v3/global',head),
        getJSON('https://pro-api.coingecko.com/api/v3/global/market_cap_chart?days=30&vs_currency=usd',head).catch(()=>null),
        // Both verified live 200 on the Analyst key 2026-12-12. Context
        // only: CoinGecko's own trending searches and Fear & Greed index,
        // never a TickerOwl verdict, signal or forecast.
        getJSON('https://pro-api.coingecko.com/api/v3/global/fear_and_greed_chart?days=30',head).catch(()=>null),
        getJSON('https://pro-api.coingecko.com/api/v3/search/trending',head).catch(()=>null),
        // Official gainers/losers and a derivatives context line, both
        // verified live 200 2026-12-12, same 15-minute overview cache.
        getJSON('https://pro-api.coingecko.com/api/v3/coins/top_gainers_losers?vs_currency=usd&duration=24h&top_coins=300',head).catch(()=>null),
        getJSON('https://pro-api.coingecko.com/api/v3/derivatives?include_tickers=unexpired',head).catch(()=>null),
        getJSON('https://pro-api.coingecko.com/api/v3/coins/list/new',head).catch(()=>null)]);
      const d=g?.data||{}, points=v=>(Array.isArray(v)?v:[])
        .filter(x=>Array.isArray(x)&&Number.isFinite(x[0])&&num(x[1])>0)
        .map(x=>[x[0],num(x[1])]);
      const marketCap=num(d.total_market_cap?.usd);
      if(!(marketCap>0)) return dayData(overviewCache);
      const at=num(d.updated_at);
      const clean=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n):'';
      const logo=cgImage;
      const trending=(Array.isArray(trend?.coins)?trend.coins:[]).map(x=>x?.item).filter(Boolean)
        .map(i=>({id:clean(i.id,80),name:clean(i.name,60),symbol:clean(i.symbol,16).toUpperCase(),
          rank:num(i.market_cap_rank),price:num(i.data?.price),
          change24h:num(i.data?.price_change_percentage_24h?.usd),image:logo(i.large||i.small||i.thumb)}))
        .filter(i=>/^[a-z0-9][a-z0-9-]*$/.test(i.id)&&i.name&&i.symbol&&i.price>0)
        .map(i=>({...i,url:`https://www.coingecko.com/en/coins/${i.id}`})).slice(0,15);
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
          change24h:num(i.usd_24h_change),volume24h:num(i.usd_24h_vol),image:logo(i.image)}))
        .filter(i=>/^[a-z0-9][a-z0-9-]*$/.test(i.id)&&i.name&&i.price>0)
        .map(i=>({...i,url:`https://www.coingecko.com/en/coins/${i.id}`})).slice(0,30);
      // Largest-open-interest perpetual per coin, labelled with its venue.
      // Market data only: no signal, no leverage, no trading menu.
      const perp=id=>(Array.isArray(deriv)?deriv:[])
        .filter(x=>x.coin_id===id&&x.contract_type==='perpetual'&&num(x.open_interest)>0)
        .sort((a,b)=>num(b.open_interest)-num(a.open_interest))[0];
      const derivatives=['bitcoin','solana'].map(id=>{const x=perp(id);return x?{coin:id,
        market:clean(x.market,40),symbol:clean(x.symbol,24),fundingRate:num(x.funding_rate),
        openInterest:num(x.open_interest)}:null}).filter(Boolean);
      const derivativesTop=(Array.isArray(deriv)?deriv:[]).filter(x=>x.contract_type==='perpetual'&&num(x.open_interest)>0)
        .sort((x,y)=>num(y.open_interest)-num(x.open_interest)).slice(0,30)
        .map(x=>({coin:clean(x.coin_id,80),market:clean(x.market,40),symbol:clean(x.symbol,30),price:num(x.price),fundingRate:num(x.funding_rate),openInterest:num(x.open_interest),volume24h:num(x.volume_24h)}));
      const newCoins=(Array.isArray(newCoinsRaw)?newCoinsRaw:[]).map(x=>({id:clean(x.id,80),symbol:clean(x.symbol,16).toUpperCase(),name:clean(x.name,60),activatedAt:num(x.activated_at)?new Date(num(x.activated_at)*1000).toISOString():null}))
        .filter(x=>/^[a-z0-9][a-z0-9-]*$/.test(x.id)&&x.name).slice(0,50);
      const data={marketCap,marketCapChange24h:num(d.market_cap_change_percentage_24h_usd),
        volume24h:num(d.total_volume?.usd),
        btcDominance:num(d.market_cap_percentage?.btc),ethDominance:num(d.market_cap_percentage?.eth),
        activeCryptocurrencies:num(d.active_cryptocurrencies),markets:num(d.markets),
        marketCapChart:points(chart?.market_cap_chart?.market_cap),
        volumeChart:points(chart?.market_cap_chart?.volume),
        trending,fearGreed,gainers:glRows(gl?.top_gainers),losers:glRows(gl?.top_losers),derivatives,derivativesTop,newCoins,
        updatedAt:at?new Date(at*1000).toISOString():null,fetchedAt:new Date().toISOString(),
        source:'CoinGecko /global + market_cap_chart + fear_and_greed_chart + /search/trending (context only)'};
      overviewCache={at:Date.now(),data}; return data;
    })().catch(()=>dayData(overviewCache)).finally(()=>{overviewInFlight=null});
    return overviewInFlight;
  }
  async function loadFresh(){
    const market=marketStatus(), started=Date.now(), degraded=[];
    let refs={},depth={},refError=null,rateLimited=Date.now()<cooldownUntil;
    const remaining=()=>started+assetsBudgetMs-Date.now();
    // No waterfall: references, pools and the context sections are all
    // submitted at once and the bounded upstream lane paces them FIFO, so
    // the verdict core (submitted first) also starts first. Only depth
    // truly depends on the reference ids. Keyless public mode keeps its
    // sequential, paced pool loop below.
    const refsPromise=rateLimited?Promise.resolve({})
      : rwaReferences().catch(e=>{refError=String(e.message||e);
          rateLimited=e.status===429; if(KEY)degraded.push('references'); return {}});
    const poolsPromise=KEY&&!rateLimited
      ? Promise.all(ASSETS.map(async a=>{
          try{return [a.id,{pools:await analystPools(a)}]}catch(e){return [a.id,{error:e}]}
        }))
      : null;
    const fxPromise=rateLimited?Promise.resolve(dayData(fxCache)):loadFx();
    // Focused product (same gate as /api/search|coin|fx): the generic
    // crypto context (1 call, 2-min cache) and global overview (7 calls,
    // 15-min cache) have no user surface -- highlights return heat only,
    // list kinds are ['recent'], Ask remaps global/fear/fx to unknown, and
    // currency icons fall back to the verified CUR_COIN_IMGS map. Fetching
    // them spent CoinGecko quota on every cold snapshot and their 700ms
    // timeout marked the whole snapshot degraded (4s cache, no-store).
    // gold/fxContext below still derive from the fx call already made.
    const contextPromise=!legacyRoutes?Promise.resolve(null)
      :rateLimited?Promise.resolve(dayData(contextCache)):loadContext();
    const overviewPromise=!legacyRoutes?Promise.resolve(null)
      :rateLimited?Promise.resolve(dayData(overviewCache)):loadOverview();
    const depthPromise=refsPromise.then(r=>(!rateLimited&&Object.keys(r).length)
      ? loadDepth(r).catch(e=>{if(e.status===429)rateLimited=true; return dayData(depthCache,{})})
      : {});
    refs=await refsPromise;
    const poolResults=poolsPromise?new Map(await poolsPromise):null;
    // Depth/context are optional sections on a soft budget: past it the
    // response returns the verdict plus the last good copy of each slow
    // section (named in `degraded`), never a hanging Function.
    // Cold gate 2026-12-13: depth (40 chart/venue calls) never blocks the
    // verdict. A cold response ships without it (named degraded, short TTL),
    // depth keeps filling its 30-minute cache in the background, the client
    // refetches once, and a detail opened meanwhile lazy-loads its own chart.
    depth=dayData(depthCache,{});
    if(KEY&&Object.keys(refs).length&&!Object.keys(depth).length) degraded.push('depth');
    depthPromise.catch(()=>{});
    const assets=[];
    for(const [index,asset] of ASSETS.entries()){ // sequential: polite to the keyless public API
      if(rateLimited&&!poolResults?.get(asset.id)?.pools){
        const old=lastGoodRow(asset.id);
        assets.push(old?{...old,stale:true,error:'Upstream rate limited; showing last good data'}:{...asset,summary:null,rwa:null,stale:false,error:'Upstream rate limited'});
        continue;
      }
      try{
        const pre=poolResults?.get(asset.id);
        if(pre?.error) throw pre.error;
        const pools=pre?pre.pools:await publicPools(asset);
        const ref=refs[asset.symbol]||null;
        const summary=summarizePools(pools,ref?.price,market);
        // Same gate as the catalog (data audit 2026-12-15): a core main
        // pool >15% from the CoinGecko reference is a broken reading,
        // not a verdict. Summary null is the UI state that already
        // exists (dashes in the table, no-light detail with retry);
        // lastGood is not updated, so it cannot become the fallback.
        const incoherent=summary&&ref?.price>0&&Math.abs(summary.deviationPct)>15;
        const d=depth[asset.id]||{};
        const venues=!incoherent&&d.venues?{...d.venues,mainVsMedianPct:summary?(summary.main.price-d.venues.medianPrice)/d.venues.medianPrice*100:null}:null;
        const row={...asset,summary:incoherent?null:summary,rwa:ref,venues,chart:d.chart||null,stale:false,fetchedAt:new Date().toISOString(),error:null,
          unavailableReason:incoherent?'price_incoherent_with_coingecko_rwa_reference':null};
        if(row.summary) lastGood.set(asset.id,row);
        assets.push(row);
      }catch(e){
        rateLimited=e.status===429;
        const old=lastGoodRow(asset.id);
        assets.push(old?{...old,stale:true,error:String(e.message||e)}:{...asset,summary:null,rwa:null,stale:false,error:String(e.message||e)});
      }
      if(!KEY&&!rateLimited&&index<ASSETS.length-1) await new Promise(r=>setTimeout(r,publicPaceMs));
    }
    const fx=await within(fxPromise,remaining(),()=>dayData(fxCache),()=>degraded.push('fx'));
    // Gate 3 (2026-12-13): the old cap was 5s from the START, so a cold
    // response whose verdict was ready earlier still sat until that wall
    // when context/overview were slow (measured 5.085s, both degraded).
    // Optional sections now get 0.7s after the verdict core, awaited in
    // parallel; past it they ship degraded and the client refetches once
    // while their own caches keep filling. Profiled cold run: core done
    // ~3.4s, optional ~1.0s later; a slow overview ships degraded rather
    // than delaying the verdict, and the client refetch fills it.
    const optionalMs=()=>Math.max(0,Math.min(remaining(),optionalDeadline-Date.now()));
    const optionalDeadline=Date.now()+700;
    const [markets,overviewData]=await Promise.all([
      within(contextPromise,optionalMs(),()=>dayData(contextCache),()=>degraded.push('context')),
      within(overviewPromise,optionalMs(),()=>dayData(overviewCache),()=>degraded.push('overview'))]);
    // XAU is the one commodity in the strip because GLDx tracks gold. The
    // /exchange_rates XAU row is "Gold - Troy Ounce" in BTC terms and our
    // fx rate is already XAU per USD, so USD per troy ounce is its honest
    // reciprocal (verified live 2026-12-12: 47570.044 / 12.786). It has no
    // 24h field and is cached with fx, so the UI labels it indicative with
    // its own fetch time. The small FX row below comes from the same
    // conversion rows and is labelled indicative, not a broker feed; the daily ECB/Frankfurter detail
    // (/api/fx) is separate and never mixed into these rows.
    const gold=fx?.rates?.XAU>0&&fx?.meta?.XAU?.type==='commodity'
      ? {symbol:'XAU',price:1/fx.rates.XAU,indicative:true,fetchedAt:fx.fetchedAt,
         source:'CoinGecko /exchange_rates XAU row (reciprocal, indicative)'}
      : null;
    // fx.rates[X] is X per USD, so USD-quoted majors are reciprocals and
    // USD-base pairs are the rate itself. Pair units never follow the
    // display-currency picker.
    const silver=fx?.rates?.XAG>0&&fx?.meta?.XAG?.type==='commodity'?1/fx.rates.XAG:null;
    const pairs=fx?[['XAU/USD',gold?.price],['XAG/USD',silver],['EUR/USD',fx.rates.EUR>0?1/fx.rates.EUR:null],
      ['GBP/USD',fx.rates.GBP>0?1/fx.rates.GBP:null],['USD/JPY',fx.rates.JPY],
      ['AUD/USD',fx.rates.AUD>0?1/fx.rates.AUD:null],['USD/CHF',fx.rates.CHF],
      ['USD/CAD',fx.rates.CAD],['NZD/USD',fx.rates.NZD>0?1/fx.rates.NZD:null],
      ['USD/CNY',fx.rates.CNY],['USD/IDR',fx.rates.IDR]]
      .filter(([,v])=>Number.isFinite(v)&&v>0).map(([pair,value])=>({pair,value})):[];
    const fxContext=pairs.length?{pairs,fetchedAt:fx.fetchedAt,
      source:'CoinGecko /exchange_rates conversion rows (indicative, not a broker feed)'}:null;
    const context=markets?{...markets,gold,fxContext}
      :((gold||fxContext)?{items:[],crypto:[],updatedAt:null,gold,fxContext}:null);
    const data={generatedAt:new Date().toISOString(),mode:KEY?'coingecko_analyst':'public_geckoterminal',market,assets,fx,context,overview:overviewData,degraded,refError,rateLimited,cooldownUntil:cooldownUntil?new Date(cooldownUntil).toISOString():null,attribution:'Data by CoinGecko API; Solana onchain pool data via GeckoTerminal'};
    // A degraded response is retried soon, not held for the full minute;
    // the slow sections keep loading into their own caches. But a section
    // that stays down must not turn that 4s retry into ~300 pool calls a
    // minute per instance (security audit 2026-12-15): consecutive
    // degraded snapshots back off 4/8/16/30s, still at most half the
    // healthy 60s copy, and one healthy load resets it. No new cache
    // layer and no CDN/browser copy; /api/check for the selected token
    // stays uncached and fresh either way, so the decision a visitor
    // opens never rides this backoff.
    // Never cache across a session boundary: the market (and every score
    // built on it) was read at the start of this load, so the TTL ends at
    // the next open/close even when that is seconds away or already past.
    degradedStreak=degraded.length?degradedStreak+1:0;
    const degradedMs=Math.min(30000,4000*2**Math.max(0,degradedStreak-1));
    cache={at:Date.now(),ttl:Math.min(degraded.length?degradedMs:CACHE_MS,Math.max(0,marketBoundaryMs(market))),data}; return data;
  }
  async function load(){
    if(cache&&Date.now()-cache.at<(cache.ttl??CACHE_MS)) return cache.data;
    // Cooldown copy must say so: unflagged it read as a healthy snapshot
    // and earned the healthy cache headers despite its real age.
    if(Date.now()<cooldownUntil&&withinDay(cache))
      return {...cache.data,rateLimited:true,cooldownUntil:new Date(cooldownUntil).toISOString()};
    inFlight??=loadFresh().finally(()=>{inFlight=null});
    return inFlight;
  }
  // Read-only holdings for a pasted PUBLIC address: CoinGecko Analyst
  // /onchain/wallets/{address}/balances (Solana since 2026-12-01), matched
  // to our curated mints by exact mint address only. No connect, no
  // signature, no cache and no storage of the address; the key stays
  // server-side and profile logs redact the address. Verified live
  // 2026-12-14: a public top holder returned all 20 core mints, an unused
  // address returned zero, and 422 filtered rows paged 100/100/100/100/22
  // with no duplicates. The app itself sends NO value/reserve minimum --
  // SLVx total reserve was only $4,494.77 that day, so a reserve floor
  // could silently drop a core balance -- and pages at the documented
  // per_page maximum of 100 until total_holdings is exhausted.
  // token_type=non_native only excludes native SOL, never a core token.
  // CoinGecko balance equalled balance_raw/10^decimals exactly for every
  // core row that day, including MCDx whose Token-2022 Scaled UI multiplier
  // was probed at 1.026136 on 2026-12-13: the endpoint reports raw tokens,
  // not the wallet-style scaled display balance. Holdings are therefore
  // derived from balance_raw (what pool prices multiply); if CoinGecko ever
  // reports a scaled balance, scaledHoldings/multipliers carry it through
  // without double-scaling. The UI names the raw-token basis.
  const walletInFlight=new Map();
  // Quota bounds (security audit 2026-12-15), no result cache: a wallet
  // is charged by the pages it will actually read (100 pages/min/IP and
  // 200/min/instance, so one 10,000-holding wallet still reads complete
  // and the next one that minute gets an honest 429, never a partial or
  // stale wallet). Page one is charged BEFORE it is fetched and the rest
  // before they are (parent-check 2026-12-15: charging after page one let
  // refused requests across IPs spend upstream without any bound), so the
  // page budget is a hard cap on wallet upstream calls per instance, and
  // Retry-After waits for the last full bucket to reset, not the first.
  // At most two wallet jobs run at once, four pages
  // at a time each, so whales cannot fill the shared CoinGecko lane and
  // starve assets/check. Same warm-instance caveat as the rate limits
  // above: this is an abuse brake, not a global platform quota.
  const walletPageBuckets=new Map(); let walletPagesGlobal=null;
  function chargeWalletPages(ip,pages){
    const now=rateNow();
    const bucket=(get,set)=>{let b=get(); if(!b||now-b.at>=60000){b={at:now,n:0};set(b)} return b};
    const mine=ip?bucket(()=>walletPageBuckets.get(ip),b=>walletPageBuckets.set(ip,b)):null;
    if(walletPageBuckets.size>5000) for(const [k,v] of walletPageBuckets){if(now-v.at>=60000)walletPageBuckets.delete(k);if(walletPageBuckets.size<=4000)break}
    const all=bucket(()=>walletPagesGlobal,b=>{walletPagesGlobal=b});
    if(!(pages>0)) return 0;
    const over=[[mine,RATE_LIMITS.walletPages],[all,RATE_LIMITS.walletPagesGlobal]]
      .filter(([b,limit])=>b&&limit>0&&b.n+pages>limit);
    if(over.length) // nothing charged, nothing fetched: the cap is hard
      return Math.max(1,...over.map(([b])=>Math.ceil((b.at+60000-now)/1000)));
    if(mine)mine.n+=pages; all.n+=pages; return 0;
  }
  let walletRunning=0; const walletQueue=[];
  async function withWalletSlot(fn){
    if(walletRunning>=2){
      if(walletQueue.length>=4) return null; // refuse fast, core lane stays free
      const got=await new Promise(resolve=>{
        const entry={resolve,timer:null};
        entry.timer=setTimeout(()=>{const i=walletQueue.indexOf(entry);
          if(i>=0)walletQueue.splice(i,1); resolve(false)},20000);
        walletQueue.push(entry);
      });
      if(!got) return null; // slot handed over on wake
    } else walletRunning++;
    try{ return await fn() }
    finally{ const next=walletQueue.shift();
      if(next){clearTimeout(next.timer);next.resolve(true)} else walletRunning-- }
  }
  async function loadWallet(raw,ip=''){
    const address=validSolanaAddress(raw);
    if(!address) return {statusCode:400,body:{error:'not a valid Solana public address'}};
    if(!KEY) return {statusCode:503,body:{error:'wallet balances need the CoinGecko Analyst server mode'}};
    if(walletInFlight.has(address)) return walletInFlight.get(address);
    const job=(async()=>{
      const r=await withWalletSlot(async()=>{try{
      const page=p=>getJSON(`https://pro-api.coingecko.com/api/v3/onchain/wallets/${address}/balances?networks=solana&token_type=non_native&per_page=100&page=${p}`,{'x-cg-pro-api-key':KEY});
      const ipKey=String(ip||'').slice(0,64);
      const busy=()=>({statusCode:429,retryAfter:refused,body:{error:'too many wallet pages this minute, try again shortly'}});
      let refused=chargeWalletPages(ipKey,1); // page one paid for before it is read
      if(refused) return busy();
      const first=await page(1), attrs=first?.data?.attributes||{};
      // A 200 without the documented shape is an outage, not an empty
      // wallet; guessing the total from page one would silently truncate.
      if(!Array.isArray(attrs.balances)||!Number.isInteger(attrs.total_holdings)||attrs.total_holdings<0)
        throw new Error('wallet shape');
      const total=attrs.total_holdings;
      // A bound, named rather than silent: 10,000 non-native holdings is
      // 100 upstream pages; past that we refuse instead of returning a
      // partial wallet that looks complete.
      if(total>10000) return {statusCode:502,body:{error:'wallet has too many token holdings to read completely'}};
      const pageCount=Math.max(1,Math.ceil(total/100));
      refused=chargeWalletPages(ipKey,pageCount-1); // the rest, before reading them
      if(refused) return busy();
      const rest=[]; // four pages at a time: a whale never owns the lane
      for(let p=2;p<=pageCount;p+=4)
        rest.push(...await Promise.all(Array.from({length:Math.min(4,pageCount-p+1)},(_,i)=>page(p+i))));
      const pages=[first,...rest];
      if(pages.some(d=>!Array.isArray(d?.data?.attributes?.balances))
        ||pages.reduce((n,d)=>n+d.data.attributes.balances.length,0)<total)
        throw new Error('wallet pages incomplete'); // never a partial wallet that looks complete
      const byAddress=new Map();
      for(const d of pages) for(const row of d.data.attributes.balances)
        if(row?.network==='solana'&&row.address&&!byAddress.has(row.address)) byAddress.set(row.address,row);
      const byMint=new Map(ASSETS.map(a=>[a.mint,a.id])), holdings={}, scaledHoldings={};
      for(const row of byAddress.values()){
        const id=byMint.get(row.address); if(!id)continue;
        const rawTokens=/^\d+$/.test(String(row.balance_raw??''))&&Number.isInteger(row.decimals)&&row.decimals>=0&&row.decimals<=18
          ? Number(row.balance_raw)/10**row.decimals:null;
        if(!(rawTokens>0))continue;
        const shown=num(row.balance);
        holdings[id]=rawTokens;
        scaledHoldings[id]=shown>0?shown:rawTokens;
      }
      const multipliers=Object.fromEntries(Object.keys(holdings)
        .map(id=>[id,scaledHoldings[id]/holdings[id]]));
      return {statusCode:200,body:{holdings,scaledHoldings,multipliers,checked:ASSETS.length,fetchedAt:new Date().toISOString(),source:'CoinGecko API /onchain/wallets/{address}/balances (read-only, exact mint match; holdings are raw tokens for pool pricing)'}};
    }catch(e){ return {statusCode:e.status===429?429:502,body:{error:'CoinGecko wallet balances unavailable right now'}}; }});
      return r??{statusCode:429,retryAfter:10,body:{error:'wallet checks are busy right now, try again shortly'}};})()
      .finally(()=>walletInFlight.delete(address));
    walletInFlight.set(address,job); return job;
  }
  // Lazy per-asset activity (Analyst, verified live 2026-12-12): the main
  // pool's most recent real swap from CoinGecko pool trades, its 24h swap
  // count from the pool row we already hold, and the token holder count
  // from token info. One asset at a time, cached five minutes. A thin pool
  // with no trades (SLVx main pool) says so; nothing is filled in. Top-10
  // distribution is deliberately not shown: issuer/custody wallets make it
  // read as a scare number for beginners.
  async function loadActivity(assetId){
    const asset=anyAsset(assetId);
    if(!asset) return {statusCode:400,body:{error:'unknown asset'}};
    if(!KEY) return {statusCode:503,body:{error:'activity needs the CoinGecko Analyst server mode'}};
    const hit=activityCache.get(assetId);
    if(hit&&Date.now()-hit.at<5*60000) return {statusCode:200,body:hit.data};
    if(!activityInFlight.has(assetId)){
      activityInFlight.set(assetId,(async()=>{
        const main=ASSETS.some(a=>a.id===assetId)
          ? (await load()).assets.find(a=>a.id===assetId)?.summary?.main
          : summarizePools(await analystPools(asset),null,marketStatus())?.main;
        if(!main?.address) return null;
        const head={'x-cg-pro-api-key':KEY};
        const [tr,info,hc]=await Promise.all([
          getJSON(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/pools/${encodeURIComponent(main.address)}/trades`,head).catch(e=>{if(e.status===429)throw e;return null}),
          getJSON(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/${asset.mint}/info`,head).catch(e=>{if(e.status===429)throw e;return null}),
          getJSON(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/${asset.mint}/holders_chart?days=30`,head).catch(()=>null)]);
        const rows=(Array.isArray(tr?.data)?tr.data:[]).map(x=>x.attributes||{})
          .filter(q=>!q.is_anomalous&&num(q.volume_in_usd)>0&&Number.isFinite(Date.parse(q.block_timestamp)))
          .sort((a,b)=>Date.parse(b.block_timestamp)-Date.parse(a.block_timestamp));
        const tx=main.transactions24h||{};
        const holders=info?.data?.attributes?.holders||null;
        const data={asset:assetId,pool:main.address,poolCreatedAt:main.createdAt||null,
          swaps24h:(num(tx.buys)||0)+(num(tx.sells)||0),buys24h:num(tx.buys),sells24h:num(tx.sells),
          lastSwap:rows[0]?{kind:['buy','sell'].includes(rows[0].kind)?rows[0].kind:null,
            volumeUsd:num(rows[0].volume_in_usd),at:new Date(rows[0].block_timestamp).toISOString()}:null,
          tradesReturned:rows.length,
          // Buy/sell USD from the trades CoinGecko returned for this pool:
          // a labelled sample (endpoint caps at the latest trades), never
          // presented as the whole day.
          sample:(()=>{if(!rows.length)return null;
            const sum=k=>rows.filter(q=>q.kind===k).reduce((a,q)=>a+(num(q.volume_in_usd)||0),0);
            return {trades:rows.length,buyUsd:sum('buy'),sellUsd:sum('sell'),
              from:new Date(rows[rows.length-1].block_timestamp).toISOString(),
              to:new Date(rows[0].block_timestamp).toISOString()}})(),
          // GeckoTerminal token-info security fields, same response, verbatim.
          security:(()=>{const a=info?.data?.attributes; if(!a) return null;
            const pick=k=>a[k]??a.holders?.[k]??a.security?.[k]??null;
            const auth=k=>{const v=pick(k);return ['yes','no','unknown'].includes(v)?v:typeof v==='boolean'?(v?'yes':'no'):null};
            return {gtScore:num(a.gt_score),gtVerified:typeof a.gt_verified==='boolean'?a.gt_verified:null,
              mintAuthority:auth('mint_authority'),freezeAuthority:auth('freeze_authority')}})(),
          holders:num(holders?.count),holdersUpdatedAt:holders?.last_updated||null,
          // CoinGecko token-info honeypot flag, same response: true/false/'unknown'
          // kept verbatim, never coerced (docs, token info by address).
          honeypot:(()=>{const v=info?.data?.attributes?.is_honeypot;return v===true||v===false?v:v==='unknown'?'unknown':null})(),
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
      const old=withinDay(activityCache.get(assetId));
      if(old) return {statusCode:200,body:{...old.data,stale:true}};
      return {statusCode:e.status===429?429:502,body:{error:'activity data unavailable right now'}};
    }
  }
  // Official complements, never the CoinGecko core: Jupiter read-only quote
  // (keyless lite API, verified 200 2026-12-12, fetched per check, no transaction)
  // and SEC EDGAR filings (official, cached 6h).
  const quoteInFlight=new Map(),companyCache=new Map(),companyInFlight=new Map(),decimalsCache=new Map();
  // Curated CIKs, each verified 2026-12-12 against data.sec.gov itself
  // (returned name + tickers matched the asset; QQQ's trust lists no
  // ticker, its name matched). No company_tickers.json lookup at runtime:
  // www.sec.gov answered that file with 403 from server IPs while
  // data.sec.gov submissions answered 200, which is exactly why filings
  // never appeared live. One cached submissions call per asset instead.
  const SEC_CIK={tsla:1318605,aapl:320193,nvda:1045810,googl:1652044,amzn:1018724,
    mstr:1050446,spy:884394,qqq:1067839,msft:789019,meta:1326801,crcl:1876042,
    coin:1679788,slv:1330568,gld:1222333,spcx:1181412,gme:1326380,
    hood:1783879,mcd:63908,avgo:1730168,pltr:1321655};
  async function loadQuote(assetId,amountRaw){
    const asset=anyAsset(assetId),amount=num(amountRaw);
    // Whole dollars only: decimals bought an unbounded cache/upstream key.
    if(!asset||!Number.isInteger(amount)||!(amount>=10&&amount<=100000)) return {statusCode:400,body:{error:'unknown asset or amount'}};
    // A quote is fetched when the amount is checked, never replayed from
    // a 30-second copy; identical clicks already in flight share one
    // upstream call, and the per-IP quote limit brakes click spam.
    const key=assetId+':'+amount;
    if(quoteInFlight.has(key)) return quoteInFlight.get(key);
    const job=(async()=>{
    try{
      const q=new URLSearchParams({inputMint:'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
        outputMint:asset.mint,amount:String(Math.round(amount*1e6)),slippageBps:'50'});
      const j=await getJSON(`https://lite-api.jup.ag/swap/v1/quote?${q}`);
      // The answer must be for this mint and this amount, in integer base
      // units -- a mismatched upstream body is refused, never displayed.
      if((j.inputMint&&j.inputMint!==q.get('inputMint'))||(j.outputMint&&j.outputMint!==asset.mint)
        ||(j.inAmount!=null&&String(j.inAmount)!==q.get('amount'))
        ||!/^\d+$/.test(String(j.outAmount??''))) throw new Error('quote mismatch');
      const out=num(j.outAmount);if(!(out>0)) throw new Error('no route');
      // Decimals differ per issuer (xStocks 8 observed live), so read the
      // mint's own decimals from CoinGecko token info (public GeckoTerminal
      // without a key) instead of assuming a scale. No Solana RPC anywhere.
      let dec=decimalsCache.get(asset.mint);
      if(dec==null){
        const info=KEY
          ? await getJSON(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/${asset.mint}/info`,{'x-cg-pro-api-key':KEY})
          : await getJSON(`https://api.geckoterminal.com/api/v2/networks/solana/tokens/${asset.mint}`);
        const dv=info?.data?.attributes?.decimals; dec=Number.isInteger(dv)?dv:null;
        if(dec==null||dec<0||dec>18) throw new Error('no decimals');
        decimalsCache.set(asset.mint,dec);
      }
      // Jupiter's own docs: priceImpactPct is a decimal ratio (0..1),
      // NOT percent points -- 0.0089 is 0.89%. Passing it through made
      // the UI print +0.01%, a hundred times too small. Out of the
      // documented range is no figure, never a guessed one.
      const impact=num(j.priceImpactPct);
      const data={asset:assetId,amountUsd:amount,tokens:out/10**dec,
        priceImpactPct:impact!=null&&impact>=0&&impact<=1?impact*100:null,
        routes:Array.isArray(j.routePlan)?j.routePlan.length:null,
        source:'Jupiter lite quote API (read-only, no transaction)',fetchedAt:new Date().toISOString()};
      return {statusCode:200,body:data};
    }catch(e){return {statusCode:e.status===429?429:502,body:{error:e.status===429?'upstream rate limited':'Jupiter quote unavailable right now'}}}
    })().finally(()=>{quoteInFlight.delete(key)});
    quoteInFlight.set(key,job); return job;
  }
  async function loadCompany(assetId){
    const asset=anyAsset(assetId);
    if(!asset) return {statusCode:400,body:{error:'unknown asset'}};
    const hit=companyCache.get(assetId);
    if(hit&&Date.now()-hit.at<6*3600000) return {statusCode:200,body:hit.data};
    // One SEC call per asset at a time: a detail opened by several
    // visitors at once must not multiply requests to data.sec.gov.
    if(companyInFlight.has(assetId)) return companyInFlight.get(assetId);
    const job=(async()=>{try{
      const cikNum=SEC_CIK[assetId]||asset.cik;
      if(!cikNum) return {statusCode:200,body:{asset:assetId,filings:[],source:'SEC EDGAR',fetchedAt:new Date().toISOString()}};
      const head={'user-agent':'TickerOwl-LongTail/0.2 (https://tickerowl.netlify.app; hackathon research)'};
      const cik=String(cikNum).padStart(10,'0');
      const j=await getJSON(`https://data.sec.gov/submissions/CIK${cik}.json`,head);
      const r=j?.filings?.recent;
      if(!r||!Array.isArray(r.form)) throw new Error('malformed SEC submissions'); // never cache an outage shape as "no filings" for 6h
      // Companies file 10-K/10-Q/8-K; the SPY/QQQ trusts report on
      // N-30D/N-CSR/N-CSRS instead, so those count too or the ETFs would
      // show nothing (or one 2004 report). Rows far older than the newest
      // match are dropped so a trust never pads the list with 2014 8-Ks.
      const matched=(r.form||[]).map((form,i)=>({form,date:r.filingDate?.[i],
          accession:r.accessionNumber?.[i],doc:r.primaryDocument?.[i]}))
        .filter(f=>['10-K','10-Q','8-K','20-F','6-K','N-30D','N-CSR','N-CSRS',
            '10-K/A','10-Q/A','8-K/A','20-F/A','6-K/A','N-CSR/A','N-CSRS/A'].includes(f.form)
          &&/^\d{4}-\d{2}-\d{2}$/.test(f.date||'')&&Number.isFinite(Date.parse(f.date))
          &&new Date(f.date+'T00:00:00Z').toISOString().slice(0,10)===f.date
          &&/^\d+-\d+-\d+$/.test(f.accession||'')
          &&/^[A-Za-z0-9._/-]+$/.test(f.doc||'')&&!String(f.doc).includes('..'))
        .sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)); // never trust row order: one bad first date emptied the card
      const newest=matched.length?Date.parse(matched[0].date):0;
      const filings=matched.filter(f=>newest-Date.parse(f.date)<=3*365*86400000)
        .slice(0,4).map(f=>({form:f.form,date:f.date,
          url:`https://www.sec.gov/Archives/edgar/data/${cikNum}/${String(f.accession).replace(/-/g,'')}/${f.doc}`}));
      const data={asset:assetId,company:String(j.name||'').slice(0,80),filings,
        source:'SEC EDGAR submissions (official)',fetchedAt:new Date().toISOString()};
      companyCache.set(assetId,{at:Date.now(),data});return {statusCode:200,body:data};
    }catch{return {statusCode:502,body:{error:'SEC EDGAR unavailable right now'}}}})()
      .finally(()=>companyInFlight.delete(assetId));
    companyInFlight.set(assetId,job); return job;
  }

  // Internal coin detail: clicking Bitcoin must stay in TickerOwl, not
  // exit to CoinGecko. Server-side CoinGecko /coins/{id} + market_chart,
  // detail cached 5 minutes and each range cached on its own clock, so a
  // judge clicking around costs a handful of calls. Context data only:
  // no 7-check verdict is invented for crypto.
  const coinDetailCache=new Map(),coinChartCache=new Map(),coinTickerCache=new Map(),
    coinOhlcCache=new Map(),coinSimilarCache=new Map();let coinCategoryCache=null,exchangeMetaCache=null;
  const COIN_RANGES={'24h':{days:'1',cacheMs:5*60000},'7d':{days:'7',cacheMs:15*60000},
    '30d':{days:'30',cacheMs:30*60000},'90d':{days:'90',cacheMs:30*60000},
    '1y':{days:'365',cacheMs:6*3600000},all:{days:'max',cacheMs:6*3600000}};
  // Official CoinGecko coin OHLC (docs.coingecko.com/reference/coins-id-ohlc,
  // checked 2026-12-13): auto granularity is 30m for 1-2 days, 4h for
  // 3-30 days, 4d beyond; paid plans add interval=hourly (1/7/14/30/90d)
  // and interval=daily (1/7/14/30/90/180d). No 1m/5m/15m coin candles and
  // no volume exist on this endpoint, so none are offered or invented.
  // 12h is exact UTC-bucket aggregation of real hourly OHLC candles.
  const COIN_TFS={'30m':{days:'1',cacheMs:5*60000},'1h':{days:'7',interval:'hourly',cacheMs:10*60000},
    '4h':{days:'30',cacheMs:15*60000},'12h':{days:'90',interval:'hourly',bucketMs:12*3600000,cacheMs:15*60000},
    '1d':{days:'180',interval:'daily',cacheMs:30*60000},'4d':{days:'365',cacheMs:60*60000}};
  async function loadCoin(id,range,wantCandles=false,tf='4h',lang='en'){
    if(!NEWS_LANGS.includes(lang))lang='en';
    if(!/^[a-z0-9][a-z0-9-]{0,79}$/.test(id||'')||!Object.hasOwn(COIN_RANGES,range||'')||!Object.hasOwn(COIN_TFS,tf||''))
      return {statusCode:400,body:{error:'unknown coin or range'}};
    if(!KEY) return {statusCode:503,body:{error:'coin detail needs the CoinGecko key'}};
    const head={'x-cg-pro-api-key':KEY};
    const clean=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n):'';
    const https=v=>{try{const u=new URL(v);return u.protocol==='https:'?u.href:null}catch{return null}};
    const logo=cgImage;
    try{
      let hit=coinDetailCache.get(id),detail=hit&&Date.now()-hit.at<5*60000?hit.data:null;
      if(!detail){
        const q=new URLSearchParams({localization:'true',tickers:'false',market_data:'true',
          community_data:'false',developer_data:'false',sparkline:'false'});
        const j=await getJSON(`https://pro-api.coingecko.com/api/v3/coins/${id}?${q}`,head);
        const m=j?.market_data||{},price=num(m.current_price?.usd);
        if(j?.id!==id||!(price>0)) return {statusCode:404,body:{error:'coin not found'}};
        // Word-boundary cut with an ellipsis: a raw 700-char slice ended
        // the live Bitcoin About mid-word ("…permissionless access th").
        const cleanDesc=v=>{if(typeof v!=='string')return '';
          const s=v.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/\s+/g,' ').trim();
          return s.length<=700?s:s.slice(0,s.lastIndexOf(' ',700)>300?s.lastIndexOf(' ',700):700).replace(/[,;:]+$/,'')+'…'};
        const desc=cleanDesc(j.description?.en);
        // Keep only displayed languages from CoinGecko localization.
        const localized=Object.fromEntries(NEWS_LANGS.map(l=>[l,{name:clean(j.localization?.[l],60),description:cleanDesc(j.description?.[l])}]).filter(([,v])=>v.name||v.description));
        detail={id,name:clean(j.name,60),symbol:clean(j.symbol,16).toUpperCase(),
          rank:num(j.market_cap_rank),image:logo(j.image?.large||j.image?.small),
          price,change1h:num(m.price_change_percentage_1h_in_currency?.usd),
          change24h:num(m.price_change_percentage_24h_in_currency?.usd??m.price_change_percentage_24h),
          change7d:num(m.price_change_percentage_7d_in_currency?.usd),
          change30d:num(m.price_change_percentage_30d_in_currency?.usd),
          change1y:num(m.price_change_percentage_1y_in_currency?.usd),
          fdv:num(m.fully_diluted_valuation?.usd),
          marketCap:num(m.market_cap?.usd),volume24h:num(m.total_volume?.usd),
          high24h:num(m.high_24h?.usd),low24h:num(m.low_24h?.usd),
          ath:num(m.ath?.usd),athDate:clean(m.ath_date?.usd,30)||null,athChange:num(m.ath_change_percentage?.usd),
          atl:num(m.atl?.usd),atlDate:clean(m.atl_date?.usd,30)||null,atlChange:num(m.atl_change_percentage?.usd),
          circulating:num(m.circulating_supply),totalSupply:num(m.total_supply),maxSupply:num(m.max_supply),
          categories:(Array.isArray(j.categories)?j.categories:[]).map(c=>clean(c,40)).filter(Boolean).slice(0,4),
          homepage:(j.links?.homepage||[]).map(https).find(Boolean)||null,
          whitepaper:https(j.links?.whitepaper),description:desc,localized,
          genesis:clean(j.genesis_date,12)||null,sentimentUp:num(j.sentiment_votes_up_percentage),sentimentDown:num(j.sentiment_votes_down_percentage),
          updatedAt:clean(j.last_updated,30)||null,
          coingeckoUrl:`https://www.coingecko.com/en/coins/${id}`};
        coinDetailCache.set(id,{at:Date.now(),data:detail});
      }
      const spec=COIN_RANGES[range],key=id+':'+range,chit=coinChartCache.get(key);
      let chart=chit&&Date.now()-chit.at<spec.cacheMs?chit.data:null;
      if(!chart){
        const q=new URLSearchParams({vs_currency:'usd',days:spec.days});
        const j=await getJSON(`https://pro-api.coingecko.com/api/v3/coins/${id}/market_chart?${q}`,head);
        const vols=new Map((Array.isArray(j?.total_volumes)?j.total_volumes:[])
          .filter(x=>Array.isArray(x)).map(x=>[x[0],num(x[1])]));
        let points=(Array.isArray(j?.prices)?j.prices:[])
          .filter(x=>Array.isArray(x)&&Number.isFinite(x[0])&&num(x[1])>0)
          .map(x=>[x[0],num(x[1]),vols.get(x[0])??null]);
        if(points.length<2) return {statusCode:502,body:{error:'no chart points for this range'}};
        const step=Math.max(1,Math.floor(points.length/400));
        points=points.filter((_,i)=>i%step===0||i===points.length-1);
        chart={range,points,from:points[0][0],to:points.at(-1)[0]};
        coinChartCache.set(key,{at:Date.now(),data:chart});
      }
      // Optional context, each cached on its own clock and each allowed to
      // fail without taking the coin page down. Probed live 2026-12-12:
      // tickers 200 (100 rows, trust_score null on page 1), OHLC 200 for
      // 1/7/30/90/365/max days, categories list + category markets 200.
      let markets=null,similar=null,candles=null;
      {const hit=coinTickerCache.get(id);
       if(hit&&Date.now()-hit.at<15*60000)markets=hit.data;
       else try{
        const j=await getJSON(`https://pro-api.coingecko.com/api/v3/coins/${id}/tickers?page=1`,head);
        // Exchange artwork + CoinGecko's own trust score live on /exchanges,
        // not on the ticker row (ticker trust_score was null on every live
        // BTC row, 2026-12-13). One call, cached a day, and a failure only
        // means plain names — never a missing markets table.
        if(!exchangeMetaCache||Date.now()-exchangeMetaCache.at>24*3600000){
         try{const list=await getJSON('https://pro-api.coingecko.com/api/v3/exchanges?per_page=250&page=1',head);
          exchangeMetaCache={at:Date.now(),data:new Map((Array.isArray(list)?list:[])
            .filter(x=>/^[a-z0-9][a-z0-9_-]{0,79}$/.test(x.id||'')) // bybit_spot, hotcoin_global…
            .map(x=>[x.id,{image:logo(x.image),trustScore:num(x.trust_score),trustRank:num(x.trust_score_rank)}]))};}
         catch{exchangeMetaCache=exchangeMetaCache||{at:Date.now(),data:new Map()}}}
        const seen=new Set(),iso=v=>{const d=typeof v==='string'?Date.parse(v):NaN;
          return Number.isFinite(d)?new Date(d).toISOString():null};
        const kept=(Array.isArray(j?.tickers)?j.tickers:[])
         .map(x=>{const meta=exchangeMetaCache.data.get(x.market?.identifier)||{};
          return {exchange:clean(x.market?.name,40),exchangeId:clean(x.market?.identifier,60)||null,
           pair:clean(x.base,16)+'/'+clean(x.target,16),
           quote:clean(x.target,16),image:meta.image||null,
           trustScore:meta.trustScore??null,trustRank:meta.trustRank??null,
           price:num(x.converted_last?.usd),volume24h:num(x.converted_volume?.usd),
           trust:['green','yellow','red'].includes(x.trust_score)?x.trust_score:null,
           spread:num(x.bid_ask_spread_percentage),
           // cost_to_move_up/down_usd came back null on every live row
           // (2026-12-13), so no depth column is offered or invented.
           lastTradedAt:iso(x.last_traded_at||x.timestamp),
           stale:!!x.is_stale,anomaly:!!x.is_anomaly}})
         .filter(x=>x.exchange&&x.price>0&&!x.stale&&!x.anomaly
           &&!/futures|perpetual|derivative/i.test(x.exchange)
           &&Math.abs(x.price-detail.price)/detail.price<=.10)
         .sort((a,b)=>(b.volume24h||0)-(a.volume24h||0))
         .filter(x=>{const k=x.exchange+'|'+x.pair;if(seen.has(k))return false;seen.add(k);return true});
        const rows=kept.slice(0,30).map(({stale,anomaly,...x})=>
          ({...x,deviation:(x.price-detail.price)/detail.price*100}));
        markets={rows,kept:kept.length,fetchedAt:new Date().toISOString(),
          returned:Array.isArray(j?.tickers)?j.tickers.length:0};
        coinTickerCache.set(id,{at:Date.now(),data:markets});
       }catch{markets=dayData(hit)}}
      {const cat=(detail.categories||[]).find(c=>!/index|holdings/i.test(c));
       if(cat){const hit=coinSimilarCache.get(cat);
        if(hit&&Date.now()-hit.at<30*60000)similar=hit.data;
        else try{
         if(!coinCategoryCache||Date.now()-coinCategoryCache.at>24*3600000){
          const list=await getJSON('https://pro-api.coingecko.com/api/v3/coins/categories/list',head);
          coinCategoryCache={at:Date.now(),data:new Map((Array.isArray(list)?list:[])
            .filter(x=>/^[a-z0-9][a-z0-9-]{0,79}$/.test(x.category_id||'')).map(x=>[x.name,x.category_id]))};}
         const cid=coinCategoryCache.data.get(cat);
         if(cid){const q=new URLSearchParams({vs_currency:'usd',category:cid,order:'market_cap_desc',
            per_page:'9',page:'1',sparkline:'false',price_change_percentage:'24h'});
          const j=await getJSON(`https://pro-api.coingecko.com/api/v3/coins/markets?${q}`,head);
          similar={category:cat,rows:(Array.isArray(j)?j:[])
            .filter(x=>/^[a-z0-9][a-z0-9-]{0,79}$/.test(x.id||'')&&num(x.current_price)>0)
            .map(x=>({id:x.id,name:clean(x.name,60),symbol:clean(x.symbol,16).toUpperCase(),
              rank:num(x.market_cap_rank),image:logo(x.image),price:num(x.current_price),
              change24h:num(x.price_change_percentage_24h_in_currency??x.price_change_percentage_24h),
              marketCap:num(x.market_cap)}))};
          coinSimilarCache.set(cat,{at:Date.now(),data:similar});}
        }catch{similar=dayData(hit)}}
       if(similar)similar={...similar,rows:similar.rows.filter(x=>x.id!==id).slice(0,6)}}
      if(wantCandles){const ts=COIN_TFS[tf],key=id+':tf:'+tf,hit=coinOhlcCache.get(key);
       if(hit&&Date.now()-hit.at<ts.cacheMs)candles=hit.data;
       else try{
        const q=new URLSearchParams({vs_currency:'usd',days:ts.days,...(ts.interval?{interval:ts.interval}:{})});
        const j=await getJSON(`https://pro-api.coingecko.com/api/v3/coins/${id}/ohlc?${q}`,head);
        let rows=(Array.isArray(j)?j:[])
         .filter(x=>Array.isArray(x)&&Number.isFinite(x[0])&&x.slice(1,5).every(v=>num(v)>0))
         .map(x=>[x[0],num(x[1]),num(x[2]),num(x[3]),num(x[4]),null])
         .sort((a,b)=>a[0]-b[0]);
        let grouped=false;
        if(ts.bucketMs){ // exact aggregation of real hourly candles; timestamps are close times
         const buckets=new Map();
         for(const r of rows){const k=Math.floor((r[0]-1)/ts.bucketMs);
          if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(r)}
         rows=[...buckets.values()].map(g=>[g.at(-1)[0],g[0][1],Math.max(...g.map(x=>x[2])),
           Math.min(...g.map(x=>x[3])),g.at(-1)[4],null]);grouped=true;}
        if(rows.length>=8){candles={tf,candles:rows,grouped,from:rows[0][0],to:rows.at(-1)[0],
           high:Math.max(...rows.map(x=>x[2])),low:Math.min(...rows.map(x=>x[3])),lastPrice:rows.at(-1)[4]};
         coinOhlcCache.set(key,{at:Date.now(),data:candles});}
       }catch{candles=dayData(hit)}}
      const loc=detail.localized?.[lang]||{};
      return {statusCode:200,body:{...detail,localized:undefined,name:loc.name||detail.name,description:loc.description||detail.description,descriptionLang:loc.description?lang:'en',chart,markets,similar,candles,
        source:'CoinGecko coin, chart, spot tickers and category context (no TickerOwl verdict)',
        fetchedAt:new Date().toISOString()}};
    }catch(e){
      if(e.status===404) return {statusCode:404,body:{error:'coin not found'}};
      return {statusCode:e.status===429?429:502,body:{error:'coin detail unavailable right now'}};
    }
  }
  // Daily reference rates, a complement beside the CoinGecko core (the brief
  // welcomes other APIs; audited 2026-12-13). There is no free, keyless,
  // licence-clean spot forex/XAU OHLC, so this is deliberately one honest
  // value per day: ECB euro reference rates for forex (USD pairs are cross
  // rates calculated here from the same date's two legs, as the ECB requires
  // calculated data to be declared) and Frankfurter v2 blended central-bank
  // rates for XAU/XAG. No candles, no volume, no intraday, no Owl Score.
  // The CoinGecko indicative strip stays separate and is never mixed in.
  const FX_PAIRS={
    EURUSD:{label:'EUR/USD',unit:'USD per EUR',calc:r=>r.USD},
    GBPUSD:{label:'GBP/USD',unit:'USD per GBP',calc:r=>r.USD/r.GBP},
    USDJPY:{label:'USD/JPY',unit:'JPY per USD',calc:r=>r.JPY/r.USD},
    USDIDR:{label:'USD/IDR',unit:'IDR per USD',calc:r=>r.IDR/r.USD},
    AUDUSD:{label:'AUD/USD',unit:'USD per AUD',calc:r=>r.USD/r.AUD},
    USDCHF:{label:'USD/CHF',unit:'CHF per USD',calc:r=>r.CHF/r.USD},
    USDCNY:{label:'USD/CNY',unit:'CNY per USD',calc:r=>r.CNY/r.USD},
    USDCAD:{label:'USD/CAD',unit:'CAD per USD',calc:r=>r.CAD/r.USD},
    NZDUSD:{label:'NZD/USD',unit:'USD per NZD',calc:r=>r.USD/r.NZD},
    XAUUSD:{label:'XAU/USD',unit:'USD per troy ounce',metal:'xau'},
    XAGUSD:{label:'XAG/USD',unit:'USD per troy ounce',metal:'xag'}};
  const FX_RANGES=new Set(['90d','1y','5y']);
  const fxDailyCache=new Map(), fxDailyInFlight=new Map(); // upstream+range -> {at,data}
  const isoDay=ts=>new Date(ts).toISOString().slice(0,10);
  function fxRangeStart(range,now=Date.now()){
    const d=new Date(now); d.setUTCHours(0,0,0,0);
    if(range==='90d') d.setUTCDate(d.getUTCDate()-90);
    else d.setUTCFullYear(d.getUTCFullYear()-(range==='5y'?5:1));
    return d.getTime();
  }
  async function fxUpstream(url,accept){
    // Not CoinGecko: its 429 cooldown neither applies nor is set here.
    // 18s timeout: a measured 5-year ECB window took 6.2s, Frankfurter
    // hangs intermittently, and on 2026-12-13 night ECB itself passed 12s
    // and 502ed a healthy range. Still one bounded call, cached 6 hours.
    const r=await fetchImpl(url,{headers:{accept,'user-agent':'TickerOwl-LongTail/0.2'},
      signal:AbortSignal.timeout(18000),redirect:'error'});
    if(!r.ok) throw new UpstreamError(r.status,new URL(url).pathname);
    return r;
  }
  function parseCsv(text){
    const rows=[]; let row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){const c=text[i];
      if(quoted){ if(c==='"'){ if(text[i+1]==='"'){cell+='"';i++} else quoted=false } else cell+=c }
      else if(c==='"'&&cell==='') quoted=true;
      else if(c===','){ row.push(cell); cell='' }
      else if(c==='\n'||c==='\r'){ if(c==='\r'&&text[i+1]==='\n')i++;
        row.push(cell); cell=''; if(row.some(v=>v!==''))rows.push(row); row=[] }
      else cell+=c; }
    if(cell!==''||row.length){ row.push(cell); if(row.some(v=>v!==''))rows.push(row) }
    return rows;
  }
  // One ECB call carries every currency for a range, cached together.
  // Weekend/TARGET-holiday gaps stay gaps; a date missing a leg is dropped
  // for that pair, never filled from another day.
  async function loadEcb(range){
    const from=isoDay(fxRangeStart(range)-14*86400000), to=isoDay(Date.now());
    const url=`https://data-api.ecb.europa.eu/service/data/EXR/D.USD+GBP+JPY+IDR+AUD+CHF+CNY+CAD+NZD.EUR.SP00.A?startPeriod=${from}&endPeriod=${to}&format=csvdata&detail=dataonly`;
    const rows=parseCsv(await (await fxUpstream(url,'text/csv')).text());
    const head=rows[0]||[], ci=head.indexOf('CURRENCY'), ti=head.indexOf('TIME_PERIOD'), vi=head.indexOf('OBS_VALUE');
    if(ci<0||ti<0||vi<0) throw new Error('ecb shape');
    const byDate={};
    for(const r of rows.slice(1)){
      const cur=r[ci], date=r[ti], v=num(r[vi]);
      if(!/^(USD|GBP|JPY|IDR|AUD|CHF|CNY|CAD|NZD)$/.test(cur||'')
        ||!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||!(v>0)) continue;
      (byDate[date]??={})[cur]=v;
    }
    if(!Object.keys(byDate).length) throw new Error('ecb empty');
    return byDate;
  }
  async function loadMetal(metal,range){
    const from=isoDay(fxRangeStart(range)-14*86400000), to=isoDay(Date.now());
    const url=`https://api.frankfurter.dev/v2/rates?from=${from}&to=${to}&base=${metal}&quotes=usd`;
    const rows=await (await fxUpstream(url,'application/json')).json();
    const byDate={};
    // Rows kept as published, weekend dates included: the blended value can
    // carry the latest published observations, which the label says plainly.
    for(const r of Array.isArray(rows)?rows:[]){
      if(String(r?.base||'').toLowerCase()!==metal||String(r?.quote||'').toLowerCase()!=='usd'
        ||!/^\d{4}-\d{2}-\d{2}$/.test(r?.date||'')||!(num(r?.rate)>0)) continue;
      byDate[r.date]=num(r.rate);
    }
    if(!Object.keys(byDate).length) throw new Error('frankfurter empty');
    return byDate;
  }
  async function fxSeries(key,loader){
    const hit=fxDailyCache.get(key);
    if(hit&&Date.now()-hit.at<6*3600000) return {data:hit.data,fetchedAt:hit.fetchedAt,stale:false};
    if(!fxDailyInFlight.has(key)){
      fxDailyInFlight.set(key,(async()=>{
        const data=await loader(), fetchedAt=new Date().toISOString();
        fxDailyCache.set(key,{at:Date.now(),data,fetchedAt});
        return {data,fetchedAt,stale:false};
      })().finally(()=>fxDailyInFlight.delete(key)));
    }
    try{ return await fxDailyInFlight.get(key) }
    catch(e){ const old=fxDailyCache.get(key);
      if(old) return {data:old.data,fetchedAt:old.fetchedAt,stale:true};
      throw e; }
  }
  async function loadFxDaily(pair,range){
    const spec=Object.hasOwn(FX_PAIRS,pair||'')?FX_PAIRS[pair]:null;
    if(!spec||!FX_RANGES.has(range)) return {statusCode:400,body:{error:'unknown pair or range'}};
    try{
      const got=spec.metal
        ? await fxSeries(spec.metal+':'+range,()=>loadMetal(spec.metal,range))
        : await fxSeries('ecb:'+range,()=>loadEcb(range));
      // The upstream window starts 14 days early so the 30-day/1-year
      // comparisons have a real point to compare with; the chart itself
      // shows exactly the requested range.
      const full=Object.keys(got.data).sort().map(date=>{
          const v=spec.metal?got.data[date]:spec.calc(got.data[date]);
          return Number.isFinite(v)&&v>0?[Date.parse(date+'T00:00:00Z'),v]:null;
        }).filter(Boolean);
      const points=full.filter(p=>p[0]>=fxRangeStart(range));
      if(points.length<8) return {statusCode:502,body:{error:'too few daily reference points'}};
      const last=full.at(-1), pctFrom=p=>p?(last[1]-p[1])/p[1]*100:null;
      const vsDays=days=>{const target=last[0]-days*86400000;
        const p=[...full].reverse().find(x=>x[0]<=target);
        return p&&target-p[0]<=10*86400000?pctFrom(p):null};
      return {statusCode:200,body:{pair,label:spec.label,kind:'daily_reference',range,
        unit:spec.unit,cross:!spec.metal&&pair!=='EURUSD',points,
        from:isoDay(points[0][0]),to:isoDay(points.at(-1)[0]),
        lastDate:isoDay(last[0]),last:last[1],
        changePct:{d1:pctFrom(full.at(-2)),d30:vsDays(30),y1:vsDays(365)},
        source:spec.metal
          ? 'Frankfurter v2 blended central-bank reference rates'
          : 'European Central Bank euro reference rates'+(pair==='EURUSD'?'':', cross rate calculated by TickerOwl'),
        note:spec.metal
          ? 'Daily blended central-bank reference rate, USD per troy ounce. Not spot or LBMA; weekend dates can carry the latest published observations.'
          : 'Daily reference rate, not a live or transaction price. No weekends or TARGET holidays.',
        stale:got.stale,fetchedAt:got.fetchedAt}};
    }catch{
      return {statusCode:502,body:{error:'daily reference data unavailable right now'}};
    }
  }
  // Lazy catalog beyond the 20-asset core (catalog.mjs: audit-screened,
  // partially verified candidates). Metadata search/pagination costs zero
  // upstream calls; live=1 checks ONLY the requested page (max 12): one
  // Solana pools call per uncached asset (60-second cache) plus at most one
  // batched /rwas/markets call per asset type for uncached symbols
  // (30-second cache, negative results included). Nothing is preloaded with
  // /api/assets, and no depth/chart/tickers calls are made here. A verdict
  // exists only when a live eligible pool (price>0, reserve>=$1k) was just
  // proven and, if CoinGecko has an RWA reference, the main pool is within
  // 15% of it; otherwise summary is null and the row says why. Thin audit
  // rows and live main pools under $50k stay labelled thin. Keyless mode
  // serves metadata only, so the public API is never burst by a catalog page.
  const catalogPoolCache=new Map(),catalogRefCache=new Map();
  async function catalogRefs(assets){
    const out={},missing=[];
    for(const a of assets){const hit=catalogRefCache.get(a.symbol);
      if(hit&&Date.now()-hit.at<REF_CACHE_MS) out[a.symbol]=hit.data; else missing.push(a)}
    for(const type of ['stock','etf']){
      const rows=missing.filter(a=>a.type===type); if(!rows.length) continue;
      const q=new URLSearchParams({asset_type:type,
        symbols:rows.map(a=>a.symbol.toLowerCase()).join(','),
        per_page:'250',page:'1',sparkline:'true',price_change_percentage:'24h,7d'});
      const data=await getJSON(`https://pro-api.coingecko.com/api/v3/rwas/markets?${q}`,{'x-cg-pro-api-key':KEY});
      const bySymbol=new Map();
      for(const r of Array.isArray(data)?data:[]) bySymbol.set(String(r.symbol||'').toUpperCase(),refFromRow(r));
      for(const a of rows){const ref=bySymbol.get(a.symbol)||null;
        catalogRefCache.set(a.symbol,{at:Date.now(),data:ref}); out[a.symbol]=ref}
    }
    return out;
  }
  async function loadCatalog(params){
    const page=catalogPage({q:params.get('q')||'',type:params.get('type')||'',
      page:params.get('page'),perPage:params.get('per_page')});
    const base={...page,audit:CATALOG_AUDIT,coreExcluded:true,
      note:'Audit-screened Solana candidates beyond the curated core; auditReserveUsd is a dated snapshot, not live liquidity.'};
    if(params.get('live')!=='1')
      return {statusCode:200,body:{...base,live:false,
        assets:page.assets.map(a=>({...a,summary:null,rwa:null,verified:false,thin:a.auditTier==='thin'}))}};
    if(!KEY) return {statusCode:503,body:{error:'live catalog checks need the CoinGecko Analyst server mode'}};
    try{
      const refs=await catalogRefs(page.assets), market=marketStatus();
      const assets=await Promise.all(page.assets.map(async a=>{
        let hit=catalogPoolCache.get(a.id);
        if(!hit||Date.now()-hit.at>=CACHE_MS){
          hit={at:Date.now(),pools:await analystPools(a)};
          catalogPoolCache.set(a.id,hit);
        }
        const rwa=refs[a.symbol]||null;
        const summary=summarizePools(hit.pools,rwa?.price,market);
        const incoherent=summary&&rwa?.price>0&&Math.abs(summary.deviationPct)>15;
        return {...a,rwa,summary:incoherent?null:summary,
          verified:!!summary&&!incoherent,
          thin:a.auditTier==='thin'||(summary?summary.main.reserve<50000:false),
          unavailableReason:!summary?'no_eligible_solana_pool':incoherent?'price_incoherent_with_coingecko_rwa_reference':null,
          poolsIndexed:hit.pools.length,fetchedAt:new Date(hit.at).toISOString()};
      }));
      return {statusCode:200,body:{...base,live:true,market,assets,
        source:'CoinGecko onchain Solana pools + /rwas/markets reference when available (this page only)'}};
    }catch(e){
      return {statusCode:e.status===429?429:502,
        body:{error:e.status===429?'upstream rate limited':'catalog data unavailable right now'}};
    }
  }

  // On-demand decision check for ONE token (fresh-check 2026-12-15): when
  // a user opens or refreshes a token, its Solana pools and its CoinGecko
  // RWA reference are read again right then -- two upstream calls, in
  // parallel -- and the verdict/score are recomputed from that reading.
  // No result cache and no CDN: identical checks already in flight share
  // one job, the per-IP check limit and the bounded upstream lane brake
  // spam, and the shared 429 cooldown applies. The venue median is read
  // here too (2026-12-15): one tickers call for the opened token only,
  // so the token on screen never shows the 30-minute depth copy; the
  // 30-day chart, news and SEC are NOT refetched and keep their own
  // timestamps. A tickers hiccup or 429 leaves venues null (the client
  // keeps its labelled copy) instead of blanking the verdict, but the
  // two are never merged: top-level rateLimited is true only when the
  // median call hit a provider 429 or this instance's cooldown from
  // one, so venues:null alone is never read as a rate limit and a real
  // 429 is never hidden inside a 200. The
  // reference upstream lags
  // (measured last_updated 81-99s old, 30s upstream cache header), so
  // freshness carries every real timestamp for the UI to show plainly.
  const checkInFlight=new Map();
  async function freshReference(asset){
    const q=new URLSearchParams({asset_type:asset.type,symbols:asset.symbol.toLowerCase(),
      per_page:'250',page:'1',sparkline:'true',price_change_percentage:'24h,7d'});
    const data=await getJSON(`https://pro-api.coingecko.com/api/v3/rwas/markets?${q}`,{'x-cg-pro-api-key':KEY});
    const row=(Array.isArray(data)?data:[]).find(r=>String(r.symbol||'').toUpperCase()===asset.symbol);
    return row?refFromRow(row):null;
  }
  async function loadCheck(assetId){
    const asset=anyAsset(assetId);
    if(!asset) return {statusCode:400,body:{error:'unknown asset'}};
    if(checkInFlight.has(asset.id)) return checkInFlight.get(asset.id);
    const job=(async()=>{
    try{
      const market=marketStatus(), core=ASSETS.some(a=>a.id===asset.id);
      let poolsAt=null,refAt=null,refStale=false;
      const [pools,rwa]=await Promise.all([
        (KEY?analystPools(asset):publicPools(asset)).then(v=>{poolsAt=new Date().toISOString();return v}),
        KEY?freshReference(asset).then(v=>{refAt=new Date().toISOString();return v})
          .catch(e=>{ if(e.status===429) throw e;
            // A reference hiccup keeps the last copy, named stale, rather
            // than blanking a check whose pools just read fine.
            // Same metric, two copies: the newer last_updated wins. The
            // snapshot copy used to be preferred blindly, so a hiccup
            // after a fresh check walked the comparison backwards.
            refStale=true;
            return [withinDay(refsCache)?.data?.[asset.symbol],dayData(catalogRefCache.get(asset.symbol))]
             .filter(Boolean)
             .sort((a,b)=>(Date.parse(b.lastUpdated||'')||0)-(Date.parse(a.lastUpdated||'')||0))[0]||null })
          :Promise.resolve(null)]);
      if(KEY&&!refStale) catalogRefCache.set(asset.symbol,{at:Date.now(),data:rwa});
      catalogPoolCache.set(asset.id,{at:Date.parse(poolsAt)||Date.now(),pools});
      const summary=summarizePools(pools,rwa?.price,market);
      let venues=null,venuesAt=null,venuesRateLimited=false;
      if(KEY&&rwa?.id&&summary){
        try{const t=await getJSON(`https://pro-api.coingecko.com/api/v3/rwas/${encodeURIComponent(rwa.id)}/tickers`,{'x-cg-pro-api-key':KEY});
          venuesAt=new Date().toISOString();
          const v=summarizeVenues(t.tickers,rwa.price);
          if(v) venues={...v,fetchedAt:venuesAt,
            mainVsMedianPct:(summary.main.price-v.medianPrice)/v.medianPrice*100};
        }catch(e){/* median is context; the verdict above already read
          fine -- but a provider 429 is named, never swallowed */
          venuesRateLimited=upstreamRateLimited(e)}
      }
      // No verdict when the main pool is incoherent with the CoinGecko
      // reference, core included (data audit 2026-12-15); the client
      // already renders a summary-null token with no light and a retry.
      const incoherent=summary&&rwa?.price>0&&Math.abs(summary.deviationPct)>15;
      const checkedAt=new Date().toISOString();
      const row={...asset,rwa,venues:incoherent?null:venues,
        summary:incoherent?null:summary,stale:false,error:null,
        fetchedAt:poolsAt,
        freshness:{checkedAt,poolsFetchedAt:poolsAt,referenceFetchedAt:refAt,
          referenceLastUpdated:rwa?.lastUpdated||null,referenceStale:refStale,
          venuesFetchedAt:venuesAt},
        ...(core?{unavailableReason:incoherent?'price_incoherent_with_coingecko_rwa_reference':null}:{verified:!!summary&&!incoherent,
          thin:asset.auditTier==='thin'||(summary?summary.main.reserve<50000:false),
          unavailableReason:!summary?'no_eligible_solana_pool':incoherent?'price_incoherent_with_coingecko_rwa_reference':null,
          poolsIndexed:pools.length})};
      if(core&&row.summary){const old=lastGood.get(asset.id)||{};
        lastGood.set(asset.id,{...old,...row,venues:row.venues??old.venues??null,chart:old.chart??null})}
      return {statusCode:200,body:{asset:row,market,checkedAt,rateLimited:venuesRateLimited,
        source:'CoinGecko onchain Solana pools + /rwas/markets reference + venue tickers, read for this check'}};
    }catch(e){
      return {statusCode:e.status===429?429:502,
        body:{error:e.status===429?'upstream rate limited':'token check unavailable right now'}};
    }
    })().finally(()=>{checkInFlight.delete(asset.id)});
    checkInFlight.set(asset.id,job); return job;
  }

  // Owl AI free text beyond the loaded snapshot (gate 6): CoinGecko search
  // for coins outside the top list. Cached, sanitized, coins only.
  const searchCache=new Map();
  async function loadSearch(q){
    const query=String(q||'').trim().slice(0,60);
    if(query.length<2) return {statusCode:200,body:{coins:[]}};
    const hit=searchCache.get(query.toLowerCase());
    if(hit&&Date.now()-hit.at<10*60000) return {statusCode:200,body:hit.data};
    try{
      const url=KEY?`https://pro-api.coingecko.com/api/v3/search?query=${encodeURIComponent(query)}`
        :`https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(query)}`;
      const j=await getJSON(url,KEY?{'x-cg-pro-api-key':KEY}:{});
      const coins=(Array.isArray(j?.coins)?j.coins:[]).slice(0,6).map(c=>({
        id:/^[a-z0-9][a-z0-9-]{0,79}$/.test(c.id||'')?c.id:null,
        name:String(c.name||'').slice(0,80),symbol:String(c.symbol||'').slice(0,16).toUpperCase(),
        rank:num(c.market_cap_rank),image:cgImage(typeof c.large==='string'?c.large:c.thumb)})).filter(c=>c.id&&c.name);
      const data={coins,source:'CoinGecko search',fetchedAt:new Date().toISOString()};
      searchCache.set(query.toLowerCase(),{at:Date.now(),data});
      return {statusCode:200,body:data};
    }catch(e){return {statusCode:e.status===429?429:502,body:{error:'search unavailable right now',coins:[]}}}
  }

  async function handle(pathname,searchParams=new URLSearchParams(),{ip=''}={}){
    // Focused product: generic coin/FX/search code is retained for tests and
    // history, but production does not expose its upstream quota by default.
    if(!legacyRoutes&&['/api/search','/api/coin','/api/fx'].includes(pathname))
      return {statusCode:404,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify({error:'not found'})};
    const retryAfter=rateLimited(pathname,ip);
    if(retryAfter) return {statusCode:429,headers:{'content-type':'application/json','cache-control':'no-store','retry-after':String(retryAfter)},body:JSON.stringify({error:'too many requests, try again shortly'})};
    // POST-only; the host adapters read the capped body and call api.ask.
    if(pathname==='/api/ask') return {statusCode:405,headers:{'content-type':'application/json',allow:'POST'},body:JSON.stringify({error:'method not allowed',fallback:true})};
    // Live relay exists only on the persistent Node host (server.mjs
    // intercepts it there). Serverless answers 204: EventSource closes
    // without retrying and without a console 404, REST stays in charge.
    if(pathname==='/api/live') return {statusCode:204,headers:{'cache-control':'no-store'},body:''};
    if(pathname==='/api/img') return loadImage(searchParams.get('u')||'');
    if(pathname==='/api/health') return {statusCode:200,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify({ok:true,mode:KEY?'analyst':'public'})};
    if(pathname==='/api/assets'){
      const data=await load();
      // No CDN and no browser cache for decision data (fresh-check
      // 2026-12-15): a browser max-age stacked on the server copy, so a
      // refresh could replay an older snapshot. The server copy itself
      // is 60s and still ends at the session boundary.
      return {statusCode:200,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify(data)};
    }
    if(pathname==='/api/search'){
      const r=await loadSearch(searchParams.get('q')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':r.statusCode===200?'public, max-age=300':'no-store'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/catalog'){
      const r=await loadCatalog(searchParams);
      const csecs=r.body?.market?Math.floor(marketBoundaryMs(r.body.market)/1000):60;
      return {statusCode:r.statusCode,headers:{'content-type':'application/json',
        'cache-control':r.statusCode===200&&searchParams.get('live')!=='1'&&csecs>0?`public, max-age=${Math.min(60,csecs)}`:'no-store'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/check'){
      const r=await loadCheck(searchParams.get('asset')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/chart'){
      const r=await loadChart(searchParams.get('asset')||'',searchParams.get('range')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':r.statusCode===200&&!r.body.stale?'public, max-age=60':'no-store'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/candles'){
      const r=await loadCandles(searchParams.get('asset')||'',searchParams.get('interval')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':r.statusCode===200&&!r.body.stale?'public, max-age=60':'no-store'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/news'){
      const r=await loadNews(searchParams.get('lang')||'en');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':r.statusCode===200&&!r.body.stale?'public, max-age=300':'no-store'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/activity'){
      const r=await loadActivity(searchParams.get('asset')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':r.statusCode===200&&!r.body.stale?'public, max-age=60':'no-store'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/quote'){
      const r=await loadQuote(searchParams.get('asset')||'',searchParams.get('amount')||'100');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/company'){
      const r=await loadCompany(searchParams.get('asset')||'');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':r.statusCode===200?'public, max-age=3600':'no-store'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/coin'){
      const r=await loadCoin(searchParams.get('id')||'',searchParams.get('range')||'30d',searchParams.get('candles')==='1',searchParams.get('tf')||'4h',searchParams.get('lang')||'en');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':r.statusCode===200?'public, max-age=60':'no-store'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/fx'){
      const r=await loadFxDaily(searchParams.get('pair')||'',searchParams.get('range')||'1y');
      return {statusCode:r.statusCode,headers:{'content-type':'application/json',
        'cache-control':r.statusCode===200&&!r.body.stale?'public, max-age=3600':'no-store'},body:JSON.stringify(r.body)};
    }
    if(pathname==='/api/wallet'){
      const r=await loadWallet(searchParams.get('address')||'',ip);
      return {statusCode:r.statusCode,headers:{'content-type':'application/json','cache-control':'no-store',
        ...(r.retryAfter?{'retry-after':String(r.retryAfter)}:{})},body:JSON.stringify(r.body)};
    }
    return null;
  }
  const secure=async(...args)=>{const r=await handle(...args); if(!r) return r;
    r.headers={'x-content-type-options':'nosniff','referrer-policy':'no-referrer',
      'content-security-policy':"default-src 'none'",...r.headers}; return r};
  return {mode:KEY?'analyst':'public',handle:secure,ask};
}

// Web-platform Request/Response adapter used by the Netlify Function.
export function createWebHandler(api){
  return async (request,context)=>{
    try{
      const u=new URL(request.url);
      if(u.pathname==='/api/ask'){
        if(request.method!=='POST')
          return new Response(JSON.stringify({error:'method not allowed',fallback:true}),{status:405,headers:{'content-type':'application/json','cache-control':'no-store',allow:'POST'}});
        if(!/^application\/json\b/i.test(request.headers.get('content-type')||''))
          return new Response(JSON.stringify({error:'expected application/json',fallback:true}),{status:415,headers:{'content-type':'application/json','cache-control':'no-store'}});
        // Read with the cap enforced while streaming, never buffer first.
        const chunks=[]; let size=0;
        if(request.body) for await (const chunk of request.body){
          size+=chunk.length;
          if(size>ASK_MAX_BODY_BYTES)
            return new Response(JSON.stringify({error:'request too large',fallback:true}),{status:413,headers:{'content-type':'application/json','cache-control':'no-store'}});
          chunks.push(chunk);
        }
        const bytes=new Uint8Array(size); let at=0;
        for(const c of chunks){ bytes.set(c,at); at+=c.length }
        const raw=new TextDecoder().decode(bytes);
        // Netlify's own client ip first; its connection header second. A
        // generic x-forwarded-for is client-spoofable, so it is not used.
        const ip=context?.ip||request.headers.get('x-nf-client-connection-ip')||'unknown';
        const result=await api.ask(raw,{ip});
        return new Response(result.body,{status:result.statusCode,headers:result.headers});
      }
      if(request.method!=='GET'){
        return new Response(JSON.stringify({error:'method not allowed'}),{status:405,headers:{'content-type':'application/json','cache-control':'no-store',allow:'GET'}});
      }
      const ip=context?.ip||request.headers.get('x-nf-client-connection-ip')||'unknown';
      const result=await api.handle(u.pathname,u.searchParams,{ip});
      return result
        ? new Response(result.statusCode===204?null:result.body,{status:result.statusCode,headers:result.headers})
        : new Response(JSON.stringify({error:'not found'}),{status:404,headers:{'content-type':'application/json','cache-control':'no-store'}});
    }catch{
      // Do not echo upstream or runtime details to the client.
      return new Response(JSON.stringify({error:'internal error'}),{status:500,headers:{'content-type':'application/json','cache-control':'no-store'}});
    }
  };
}
