import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {summarizePools,ASSETS} from '../lib.mjs';
import {createApi} from '../api-core.mjs';

// Honest-score remainder (data audit 2026-12-15, points 5-6 and the
// top-8 label): one pool earns no agreement points, a core reading
// >15% from the CoinGecko reference gets no verdict on any route, and
// totals are labelled as the up-to-8 largest pools in 12 languages.
const json=data=>({ok:true,status:200,headers:{get:()=>null},json:async()=>data});
const pool=(mint,price=100)=>({data:[{attributes:{
  address:'mock-pool',name:'MOCK / USDC',base_token_price_usd:String(price),
  reserve_in_usd:'1000000',volume_usd:{h24:'12345'},
  price_change_percentage:{h24:'1.5'},transactions:{h24:{buys:3,sells:2}},
  pool_created_at:'2026-01-01T00:00:00Z'},
  relationships:{base_token:{data:{id:`solana_${mint}`}},dex:{data:{id:'d'}}}}],
  included:[{id:'d',attributes:{name:'Mock DEX'}}]});
const tsla=ASSETS.find(a=>a.id==='tsla');

test('one pool earns no agreement points; a real neighbour still can',()=>{
 const one=summarizePools([{price:100,reserve:1000000,volume24h:5}],100,{open:true});
 assert.equal(one.spreadPct,0);
 assert.equal(one.checks.filter(c=>c.id.startsWith('pools')&&c.pass).length,0,
  '0% spread against itself is not agreement');
 assert.equal(one.reasons[2],'pools_single');
 assert.equal(one.points,5,'price 2 + liquidity 2 + market 1, never 7');
 assert.equal(one.checks.filter(c=>c.pass).length,one.points);
 const two=summarizePools([{price:100,reserve:1000000,volume24h:5},
  {price:100.2,reserve:500000,volume24h:5}],100,{open:true});
 assert.equal(two.points,7); assert.equal(two.reasons[2],'pools_agree');
 // A dust-only neighbour under $1k is dropped before scoring, so that
 // is still one eligible pool, not agreement.
 const dust=summarizePools([{price:100,reserve:1000000,volume24h:5},
  {price:100,reserve:500,volume24h:5}],100,{open:true});
 assert.equal(dust.reasons[2],'pools_single'); assert.equal(dust.points,5);
});

test('core check incoherent with the reference: no verdict, named reason',async()=>{
 const api=createApi({key:'dummy',fetchImpl:async url=>{const u=new URL(url);
  if(u.pathname.endsWith('/rwas/markets'))
   return json([{id:'x',symbol:'TSLA',tokenized_market_data:{current_price:100}}]);
  if(u.pathname.endsWith('/tickers')) return json({tickers:[]});
  return json(pool(u.pathname.split('/').at(-2),130));}});
 const d=JSON.parse((await api.handle('/api/check',new URLSearchParams({asset:'tsla'}))).body);
 assert.equal(d.asset.summary,null,'+30% core pool is not a normal light');
 assert.equal(d.asset.venues,null);
 assert.equal(d.asset.unavailableReason,'price_incoherent_with_coingecko_rwa_reference');
});

test('core snapshot incoherent: summary null for that token only',async()=>{
 const api=createApi({key:'dummy',publicPaceMs:0,fetchImpl:async url=>{const u=new URL(url);
  if(u.pathname.endsWith('/rwas/markets'))
   return json([{id:'x',symbol:'TSLA',tokenized_market_data:{current_price:100}}]);
  if(u.pathname.endsWith('/pools')){
   const mint=u.pathname.split('/').at(-2);
   return json(pool(mint,mint===tsla.mint?130:100));}
  return json([]);}});
 const d=JSON.parse((await api.handle('/api/assets')).body);
 const t=d.assets.find(a=>a.id==='tsla');
 assert.equal(t.summary,null);
 assert.equal(t.unavailableReason,'price_incoherent_with_coingecko_rwa_reference');
 assert.ok(d.assets.filter(a=>a.id!=='tsla').every(a=>a.summary),
  'one broken core reading never blanks the rest');
});

test('live reading >15% from the comparison is rejected, not scored',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const start=src.indexOf('let liveState=null');
 const end=src.indexOf("document.addEventListener('visibilitychange'",start);
 const NOW=Date.parse('2026-12-15T01:00:00Z'), iso=ms=>new Date(ms).toISOString();
 const pools=[{address:'pool-main',price:40,reserve:900000,volume24h:1},
  {address:'pool-2',price:39.96,reserve:300000,volume24h:1}];
 const data={assets:[{id:'tsla',summary:summarizePools(pools,40,{open:true}),
  rwa:{price:40,lastUpdated:iso(NOW-90000)},fetchedAt:iso(NOW),
  freshness:{poolsFetchedAt:iso(NOW)}}],market:{open:true}};
 class ES{constructor(){this.url=arguments[0]} close(){}}
 const live=new Function('data','view','summarizePools','EventSource','document',
  'userBusy','render','scrollTo','scrollY','setTimeout','clearTimeout','Date',
  src.slice(start,end)+';return {applyLive}')(
  data,'asset',summarizePools,ES,{visibilityState:'visible'},
  ()=>false,()=>{},()=>{},0,setTimeout,clearTimeout,Date);
 // 47 is +17.5% from the $40 comparison and inside the old 50% guard.
 assert.equal(live.applyLive({kind:'top',asset:'tsla',price:47,reserve:910000,
  pool:'pool-main',at:iso(NOW+10000)}),false);
 assert.equal(data.assets[0].summary.main.price,40,'last coherent reading stays');
 assert.equal(live.applyLive({kind:'top',asset:'tsla',price:41,reserve:910000,
  pool:'pool-main',at:iso(NOW+20000)}),true,'a coherent tick still lands');
 assert.equal(data.assets[0].summary.main.price,41);
});

test('top-8 and incoherent labels exist in 12 languages, headers qualified',()=>{
 const js=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const block=js.slice(js.indexOf('Honest-score labels'),js.indexOf('const BLURBS_I18N='));
 for(const l of ['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th'])
  assert.match(block,new RegExp(`\\n ${l}:\\['[^']*8[^']*','`),l+' top-8 + incoherent');
 assert.match(block,/reasons\.pools_single=T\[k\]\.onePool/);
 assert.match(js,/sortHead\('volume',t\.volumeCol,'hide-s col-vol',t\.volumeCol\+' · '\+t\.totalLiquidity\)/);
 assert.match(js,/cat-liq-h" title="\$\{esc\(t\.liquidityCol\+' · '\+t\.totalLiquidity\)\}"/);
 assert.match(js,/price_incoherent_with_coingecko_rwa_reference'&&t\.incoherentNote/);
});
