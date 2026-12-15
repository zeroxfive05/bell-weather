import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createApi} from '../api-core.mjs';
import {CATALOG} from '../catalog.mjs';

// Fresh decision check (2026-12-15), stubs only: one token re-read on
// demand, no result/CDN/browser cache, coalescing, honest 429/fallback.
const json=data=>({ok:true,status:200,headers:{get:()=>null},json:async()=>data});
const fail=(status=502)=>({ok:false,status,headers:{get:()=>null},json:async()=>({})});
const pool=(mint,price=100,reserve=1000000)=>({data:[{attributes:{
  address:'mock-pool',name:'MOCK / USDC',base_token_price_usd:String(price),
  reserve_in_usd:String(reserve),volume_usd:{h24:'12345'},
  price_change_percentage:{h24:'1.5'},transactions:{h24:{buys:3,sells:2}},
  pool_created_at:'2026-01-01T00:00:00Z'},
  relationships:{base_token:{data:{id:`solana_${mint}`}},dex:{data:{id:'d'}}}}],
  included:[{id:'d',attributes:{name:'Mock DEX'}}]});

test('check re-reads one token: pools+reference+median, verdict from that reading, unstored',async()=>{
  const calls=[]; let price=100;
  const api=createApi({key:'dummy',fetchImpl:async url=>{const u=new URL(url);calls.push(u.pathname);
    if(u.pathname.endsWith('/rwas/markets')){
      assert.equal(u.searchParams.get('symbols'),'tsla','one symbol, never the catalog');
      return json([{id:'tesla-x',symbol:'TSLA',tokenized_market_data:
        {current_price:100,last_updated:'2026-12-14T17:40:00Z',sparkline_in_7d:{price:[99,100]}}}]);}
    if(u.pathname.endsWith('/pools')) return json(pool(u.pathname.split('/').at(-2),price));
    if(u.pathname.endsWith('/tickers')) return json({tickers:[99,100,101].map(usd=>
      ({converted_last:{usd},converted_volume:{usd:1000},bid_ask_spread_percentage:.1}))});
    throw new Error('unexpected upstream '+u.pathname);}});
  const r=await api.handle('/api/check',new URLSearchParams({asset:'tsla'}));
  assert.equal(r.statusCode,200);
  assert.equal(r.headers['cache-control'],'no-store');
  assert.equal(r.headers['netlify-cdn-cache-control'],undefined);
  assert.equal(calls.length,3,'pools + reference + this token median, no chart/news');
  const d=JSON.parse(r.body);
  assert.equal(d.asset.summary.main.price,100);
  assert.equal(d.asset.summary.deviationPct,0);
  assert.equal(d.asset.freshness.referenceLastUpdated,'2026-12-14T17:40:00Z',
    'upstream lag timestamp carried through, never hidden');
  assert.ok(d.asset.freshness.poolsFetchedAt&&d.asset.freshness.checkedAt);
  assert.equal(d.asset.venues.medianPrice,100,'median read for the opened token, not the 30-minute copy');
  assert.ok(d.asset.venues.fetchedAt&&d.asset.freshness.venuesFetchedAt);
  // No result cache: a second check reads again and sees the new price.
  price=103;
  const d2=JSON.parse((await api.handle('/api/check',new URLSearchParams({asset:'tsla'}))).body);
  assert.equal(d2.asset.summary.main.price,103);
  assert.ok(Math.abs(d2.asset.summary.deviationPct-3)<1e-9,'score recomputed from the new reading');
  assert.equal(calls.length,6);
  assert.equal((await api.handle('/api/check',new URLSearchParams({asset:'nope'}))).statusCode,400);
});

test('check coalesces identical clicks and rate-limits per IP',async()=>{
  let n=0;
  const api=createApi({key:'dummy',fetchImpl:async url=>{n++;const u=new URL(url);
    await new Promise(r=>setTimeout(r,30));
    return u.pathname.endsWith('/rwas/markets')
      ? json([{id:'x',symbol:'TSLA',tokenized_market_data:{current_price:100}}])
      : json(pool(u.pathname.split('/').at(-2)));}});
  const [a,b,c]=await Promise.all([1,2,3].map(()=>
    api.handle('/api/check',new URLSearchParams({asset:'tsla'}))));
  assert.equal(n,3,'three simultaneous clicks, one upstream job');
  assert.equal(a.body,b.body); assert.equal(b.body,c.body);
  const limited=createApi({rateLimits:{check:1},rateNow:()=>1000,
    fetchImpl:async()=>{throw new Error('must not fetch')}});
  await limited.handle('/api/check',new URLSearchParams({asset:'nope'}),{ip:'a'});
  assert.equal((await limited.handle('/api/check',new URLSearchParams({asset:'nope'}),{ip:'a'})).statusCode,429);
});

test('check: upstream 429 stays 429; reference hiccup is named stale; catalog gate kept',async()=>{
  const up=createApi({key:'dummy',fetchImpl:async()=>fail(429)});
  const r=await up.handle('/api/check',new URLSearchParams({asset:'tsla'}));
  assert.equal(r.statusCode,429); assert.equal(r.headers['cache-control'],'no-store');

  let refDown=false;
  const api=createApi({key:'dummy',fetchImpl:async url=>{const u=new URL(url);
    if(u.pathname.endsWith('/rwas/markets')) return refDown?fail()
      :json([{id:'x',symbol:'TSLA',tokenized_market_data:{current_price:100,last_updated:'2026-12-14T17:40:00Z'}}]);
    return json(pool(u.pathname.split('/').at(-2)));}});
  await api.handle('/api/check',new URLSearchParams({asset:'tsla'}));
  refDown=true;
  const d=JSON.parse((await api.handle('/api/check',new URLSearchParams({asset:'tsla'}))).body);
  assert.equal(d.asset.freshness.referenceStale,true,'old reference named stale, not dressed as new');
  assert.equal(d.asset.rwa.price,100);

  // Catalog token far from its reference: no verdict, same gate as /api/catalog.
  const cat=CATALOG[0];
  const capi=createApi({key:'dummy',fetchImpl:async url=>{const u=new URL(url);
    if(u.pathname.endsWith('/rwas/markets'))
      return json([{id:'x',symbol:cat.symbol,tokenized_market_data:{current_price:100}}]);
    return json(pool(u.pathname.split('/').at(-2),130));}});
  const cd=JSON.parse((await capi.handle('/api/check',new URLSearchParams({asset:cat.id}))).body);
  assert.equal(cd.asset.summary,null);
  assert.equal(cd.asset.unavailableReason,'price_incoherent_with_coingecko_rwa_reference');
});

test('quote fetched per check, coalesced in flight, unstored',async()=>{
  let jup=0;
  const api=createApi({key:'dummy',fetchImpl:async url=>{const u=new URL(url);
    if(u.hostname==='lite-api.jup.ag'){jup++;await new Promise(r=>setTimeout(r,20));
      return json({outAmount:String(10000000+jup),priceImpactPct:'0.001',routePlan:[{}]});}
    return json({data:{attributes:{decimals:8}}});}});
  const [a,b]=await Promise.all([1,2].map(()=>
    api.handle('/api/quote',new URLSearchParams({asset:'tsla',amount:'100'}))));
  assert.equal(jup,1,'identical in-flight clicks share one quote call');
  assert.equal(a.headers['cache-control'],'no-store');
  const c=await api.handle('/api/quote',new URLSearchParams({asset:'tsla',amount:'100'}));
  assert.equal(jup,2,'a later check is a new quote, never a 30s replay');
  assert.notEqual(JSON.parse(a.body).tokens,JSON.parse(c.body).tokens);
  assert.equal(b.statusCode,200);
});

test('client: open/refresh triggers, race guards, 12-language freshness line',async()=>{
  const js=await readFile(new URL('../public/app.js',import.meta.url),'utf8');
  assert.match(js,/view==='asset'\|\|\(view==='watch'&&watchedNow\.includes\(found\.id\)\)\)\)requestFresh\(found\.id\)/);
  assert.match(js,/rn\.onclick=async\(\)=>\{await load\(\);requestFresh\(selected,true\)\}/);
  assert.match(js,/cur\.seq!==seq/,'late answer cannot overwrite a newer check');
  assert.match(js,/if\(!onScreen\(\)\)return/,'late answer repaints only selected or its Watch row');
  assert.match(js,/userBusy\(\)&&tries\+\+<20/,'typing is never interrupted');
  assert.match(js,/cache:'no-store'/);
  for(const l of ['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th'])
    assert.match(js,new RegExp(`\\n${l}:\\{both:'[^']*\\{time\\}[^']*\\{ref\\}`),l+' freshness line');
  assert.ok((js.match(/class="fresh-line"/g)||[]).length>=2,'checker + detail');
});
