import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createApi} from '../api-core.mjs';
import {ASSETS} from '../lib.mjs';

// Final cache decision (2026-12-15): NO Netlify CDN cache for API data.
// Browser headers are the pre-cache-quota behaviour; only /api/img and
// static assets keep CDN caching. Local stubs only.

const json=data=>({ok:true,status:200,headers:{get:()=>null},json:async()=>data});
const fail=(status=502)=>({ok:false,status,headers:{get:()=>null},json:async()=>({})});
const pool=mint=>({data:[{attributes:{
  address:'mock-pool',name:'MOCK / USDC',base_token_price_usd:'100',
  reserve_in_usd:'1000000',volume_usd:{h24:'12345'},
  price_change_percentage:{h24:'1.5'},transactions:{h24:{buys:3,sells:2}},
  pool_created_at:'2026-01-01T00:00:00Z'},
  relationships:{base_token:{data:{id:`solana_${mint}`}},dex:{data:{id:'d'}}}}],
  included:[{id:'d',attributes:{name:'Mock DEX'}}]});
function noStore(r,label){
  assert.equal(r.headers['cache-control'],'no-store',label);
  assert.equal(r.headers['netlify-cdn-cache-control'],undefined,label+' must not be CDN-stored');
}
function browserOnly(r,browserSecs,label){
  assert.equal(r.statusCode,200,label);
  assert.equal(r.headers['cache-control'],`public, max-age=${browserSecs}`,label);
  assert.equal(r.headers['netlify-cdn-cache-control'],undefined,label+' must have no CDN header');
}
// Advance only Date.now (the warm-cache clock) so a cached copy expires
// and the stale-labelled fallback can be exercised without waiting.
async function later(ms,fn){
  const real=Date.now, base=real();
  Date.now=()=>base+ms;
  try{ return await fn() } finally{ Date.now=real }
}

test('no API CDN: chart/candles/news/activity/company keep old browser headers only',async()=>{
  // Chart, with distinct asset/range queries.
  let chartDown=false; const chartCalls=[];
  const chartApi=createApi({key:'dummy',fetchImpl:async url=>{const u=new URL(url);
    if(u.pathname.endsWith('/rwas/markets')) return json(u.searchParams.get('asset_type')==='stock'
      ?[{id:'tesla-x',symbol:'TSLA',tokenized_market_data:{current_price:100}},
        {id:'apple-x',symbol:'AAPL',tokenized_market_data:{current_price:200}}]:[]);
    chartCalls.push(u.pathname+'?'+u.searchParams.get('days'));
    if(chartDown) return fail();
    return json({tokenized_prices:Array.from({length:24},(_,i)=>[i+1,100+i])});}});
  const c1=await chartApi.handle('/api/chart',new URLSearchParams({asset:'tsla',range:'24h'}));
  browserOnly(c1,60,'chart');
  const c2=await chartApi.handle('/api/chart',new URLSearchParams({asset:'tsla',range:'90d'}));
  const c3=await chartApi.handle('/api/chart',new URLSearchParams({asset:'aapl',range:'24h'}));
  assert.deepEqual([c1,c2,c3].map(r=>{const d=JSON.parse(r.body);return d.asset+':'+d.range}),
    ['tsla:24h','tsla:90d','aapl:24h'],'asset/range queries never share a body');
  assert.equal(new Set(chartCalls).size,3,'three distinct upstream keys');
  noStore(await chartApi.handle('/api/chart',new URLSearchParams({asset:'tsla',range:'5y'})),'chart 400');
  chartDown=true;
  const staleChart=await later(6*60000,()=>chartApi.handle('/api/chart',new URLSearchParams({asset:'tsla',range:'24h'})));
  assert.equal(JSON.parse(staleChart.body).stale,true);
  noStore(staleChart,'stale chart');

  // Candles, distinct intervals.
  let candleDown=false;
  const rows=Array.from({length:40},(_,i)=>[1800000000-i*900,100+i,102+i,99+i,101+i,5000+i]);
  const candleApi=createApi({key:'dummy',fetchImpl:async()=>candleDown?fail()
    :json({data:{attributes:{ohlcv_list:rows}},meta:{base:{symbol:'TSLAx'},quote:{symbol:'USDC'}}})});
  browserOnly(await candleApi.handle('/api/candles',new URLSearchParams({asset:'tsla',interval:'1m'})),60,'candles');
  const other=await candleApi.handle('/api/candles',new URLSearchParams({asset:'tsla',interval:'1h'}));
  assert.equal(JSON.parse(other.body).interval,'1h');
  candleDown=true;
  const staleCandles=await later(2*60000,()=>candleApi.handle('/api/candles',new URLSearchParams({asset:'tsla',interval:'1m'})));
  assert.equal(JSON.parse(staleCandles.body).stale,true);
  noStore(staleCandles,'stale candles');

  // News: browser 300 kept, language queries distinct.
  let newsDown=false;
  const newsApi=createApi({key:'dummy',fetchImpl:async url=>{if(newsDown) return fail();
    const lang=new URL(url).searchParams.get('language');
    return json([{title:'Solana story '+lang,url:'https://example.com/'+lang,
      posted_at:'2026-12-12T08:00:00Z',source_name:'Mock',related_coin_ids:[]}]);}});
  const n1=await newsApi.handle('/api/news',new URLSearchParams({lang:'en'}));
  browserOnly(n1,300,'news');
  const n2=await newsApi.handle('/api/news',new URLSearchParams({lang:'id'}));
  assert.deepEqual([n1,n2].map(r=>JSON.parse(r.body).lang),['en','id']);
  noStore(await newsApi.handle('/api/news',new URLSearchParams({lang:'xx'})),'news 400');
  newsDown=true;
  const staleNews=await later(31*60000,()=>newsApi.handle('/api/news',new URLSearchParams({lang:'en'})));
  assert.equal(JSON.parse(staleNews.body).stale,true);
  noStore(staleNews,'stale news');

  // Activity (catalog asset, so no snapshot load is involved).
  let actDown=false;
  const actApi=createApi({key:'dummy',fetchImpl:async url=>{if(actDown) return fail();
    const u=new URL(url);
    if(u.pathname.endsWith('/trades')) return json({data:[{attributes:{kind:'buy',
      volume_in_usd:'50',block_timestamp:'2026-12-12T09:23:07Z',is_anomalous:false}}]});
    if(u.pathname.endsWith('/info')) return json({data:{attributes:{holders:{count:10}}}});
    if(u.pathname.endsWith('/holders_chart')) return json({});
    return json(pool(u.pathname.split('/').at(-2)));}});
  browserOnly(await actApi.handle('/api/activity',new URLSearchParams({asset:'nflx'})),60,'activity');
  noStore(await actApi.handle('/api/activity',new URLSearchParams({asset:'btc'})),'activity 400');
  actDown=true;
  const staleAct=await later(6*60000,()=>actApi.handle('/api/activity',new URLSearchParams({asset:'nflx'})));
  assert.equal(JSON.parse(staleAct.body).stale,true);
  noStore(staleAct,'stale activity');

  // Company: SEC filings have no stale fallback; browser hour kept,
  // a failure is an unstored 502.
  let secDown=false;
  const secApi=createApi({key:'dummy',fetchImpl:async()=>secDown?fail()
    :json({name:'Tesla, Inc.',filings:{recent:{form:['10-Q'],filingDate:['2026-10-22'],
      accessionNumber:['0001-26-1'],primaryDocument:['a.htm']}}})});
  browserOnly(await secApi.handle('/api/company',new URLSearchParams({asset:'tsla'})),3600,'company');
  noStore(await secApi.handle('/api/company',new URLSearchParams({asset:'btc'})),'company 400');
  secDown=true;
  const secFail=await secApi.handle('/api/company',new URLSearchParams({asset:'aapl'}));
  assert.equal(secFail.statusCode,502); noStore(secFail,'company 502');
});

test('no API CDN: decision data unstored, audit metadata browser-only',async t=>{
  // Monday 2026-12-14 09:28 New York: the open is exactly 120s away.
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-14T14:28:00Z')});
  const fetchImpl=async url=>{const u=new URL(url);
    if(u.pathname.endsWith('/rwas/markets')){
      const symbols=(u.searchParams.get('symbols')||'').split(',').filter(Boolean);
      return json(!symbols.includes('nflx')
        ? [] // core references empty: healthy pool snapshot, as in the cold-lane test
        : symbols.map(s=>({id:s,symbol:s,image:'',
            tokenized_market_data:{current_price:100,last_updated:'2026-12-12T00:00:00Z'}})));}
    if(u.pathname.endsWith('/pools')) return json(pool(u.pathname.split('/').at(-2)));
    return json({});};
  const api=createApi({key:'dummy',fetchImpl,publicPaceMs:0});
  const assets=await api.handle('/api/assets');
  assert.deepEqual(JSON.parse(assets.body).degraded,[]);
  assert.equal(assets.headers['cache-control'],'no-store','fresh-check: browser copy never stacks on the 60s server copy');
  assert.equal(assets.headers['netlify-cdn-cache-control'],undefined,'assets CDN removed too');
  const catalog=await api.handle('/api/catalog',new URLSearchParams('live=1&q=nflx'));
  assert.equal(catalog.statusCode,200);
  assert.equal(JSON.parse(catalog.body).live,true);
  assert.equal(catalog.headers['cache-control'],'no-store','live catalog is decision data');
  assert.equal(catalog.headers['netlify-cdn-cache-control'],undefined);
  // The non-live audit page has no market state: old plain browser minute.
  const audit=await api.handle('/api/catalog',new URLSearchParams('q=nflx'));
  assert.equal(audit.headers['cache-control'],'public, max-age=60');
  assert.equal(audit.headers['netlify-cdn-cache-control'],undefined);
  // No key: live catalog is an unstored 503.
  const noKey=await createApi({fetchImpl}).handle('/api/catalog',new URLSearchParams('live=1'));
  assert.equal(noKey.statusCode,503); noStore(noKey,'catalog 503');
});

test('no API CDN: quote unstored; wallet/health/429/legacy unstored',async()=>{
  const quoteApi=createApi({key:'dummy',fetchImpl:async url=>{const u=new URL(url);
    if(u.hostname==='lite-api.jup.ag'){
      const usd=Number(u.searchParams.get('amount'))/1e6;
      return json({outAmount:String(usd*100000),priceImpactPct:'0.001',routePlan:[{}]});}
    return json({data:{attributes:{decimals:8}}});}});
  const q1=await quoteApi.handle('/api/quote',new URLSearchParams({asset:'tsla',amount:'100'}));
  assert.equal(q1.statusCode,200);
  assert.equal(q1.headers['cache-control'],'no-store');
  assert.equal(q1.headers['netlify-cdn-cache-control'],undefined,
    'a nominal quote is never served stale from a shared cache');
  const q2=await quoteApi.handle('/api/quote',new URLSearchParams({asset:'tsla',amount:'200'}));
  assert.deepEqual([q1,q2].map(r=>JSON.parse(r.body).amountUsd),[100,200],
    'amount queries never share a body');
  noStore(await quoteApi.handle('/api/quote',new URLSearchParams({asset:'tsla',amount:'1'})),'quote 400');

  const walletApi=createApi({key:'dummy',fetchImpl:async()=>
    json({data:{attributes:{total_holdings:0,balances:[]}}})});
  noStore(await walletApi.handle('/api/wallet',new URLSearchParams({address:ASSETS[0].mint})),'wallet 200');
  noStore(await walletApi.handle('/api/health'),'health');
  // GET ask back to the pre-quota handle() response; both host adapters
  // (Netlify createWebHandler, local server) already send their own
  // no-store 405 before this branch can run in production.
  const ask=await walletApi.handle('/api/ask');
  assert.equal(ask.statusCode,405);
  assert.equal(ask.headers['cache-control'],undefined);
  assert.equal(ask.headers['netlify-cdn-cache-control'],undefined);
  for(const path of ['/api/search','/api/coin','/api/fx']){
    const r=await walletApi.handle(path,new URLSearchParams());
    assert.equal(r.statusCode,404,path+' stays closed in production'); noStore(r,path);
  }
  // Warm-instance limiter 429.
  const limited=createApi({rateLimits:{wallet:1},rateNow:()=>1000,
    fetchImpl:async()=>{throw new Error('must not fetch')}});
  await limited.handle('/api/wallet',new URLSearchParams({address:'bad'}),{ip:'a'});
  const r429=await limited.handle('/api/wallet',new URLSearchParams({address:'bad'}),{ip:'a'});
  assert.equal(r429.statusCode,429); noStore(r429,'limiter 429');
  // Upstream 429 is unstored too.
  const up429=createApi({key:'dummy',fetchImpl:async()=>fail(429)});
  const news429=await up429.handle('/api/news',new URLSearchParams({lang:'en'}));
  assert.equal(news429.statusCode,429); noStore(news429,'upstream 429');
});

test('no API CDN in source except img; polling and retry back to pre-quota',async()=>{
  const core=await readFile(new URL('../api-core.mjs',import.meta.url),'utf8');
  assert.ok(!/netlify-vary|cache-key/i.test(core));
  assert.equal((core.match(/netlify-cdn-cache-control/g)||[]).length,1,
    'exactly one CDN header in api-core: the image proxy');
  assert.match(core,/imageCache[\s\S]*netlify-cdn-cache-control':`public, durable, s-maxage=\$\{imgSecs\}`/);
  assert.match(core,/const CACHE_MS=60000, REF_CACHE_MS=30000, DEPTH_CACHE_MS=30\*60000;/,
    'decision cache short, depth separate (fresh-check)');
  const js=await readFile(new URL('../public/app.js',import.meta.url),'utf8');
  // The pre-existing automatic timers keep their visible+online guard,
  // unchanged; the cache-quota retry guard is fully reverted.
  assert.match(js,/setInterval\(\(\)=>\{if\(document\.visibilityState==='visible'&&navigator\.onLine\)load\(true\)\},120000\)/);
  assert.match(js,/if\(document\.visibilityState!=='visible'\|\|!navigator\.onLine\|\|loadingNow\|\|userBusy\(\)\)\{\s*\n\s*boundaryTimer=setTimeout\(fire,5000\)/);
  assert.ok(!js.includes('deferAutoRetry'),'cache-quota retry guard reverted');
  assert.match(js,/let tries=0;const again=\(\)=>\{if\(\(loadingNow\|\|\(data&&userBusy\(\)\)\)&&tries\+\+<20\)\{setTimeout\(again,4500\);return\}load\(true\)\};/,
    'pre-quota degraded retry restored');
});
