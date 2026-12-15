import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {summarizePools,percentDisplayDigits} from '../lib.mjs';

const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const api=readFileSync(new URL('../api-core.mjs',import.meta.url),'utf8');
const pool=(price,reserve,address)=>({price,reserve,volume24h:0,address});

test('one solid pool never re-admits dust for spread or extremes',()=>{
 const s=summarizePools([pool(100,1000000,'main'),pool(340,1200,'dust'),
  pool(20,1100,'dust2')],100,{open:true});
 assert.equal(s.spreadPct,0);
 assert.equal(s.reasons[2],'pools_single');
 assert.equal(s.bestPool.address,'main'); assert.equal(s.worstPool.address,'main');
 assert.equal(s.pools.length,3); // dust rows still shown below
 assert.equal(s.points,5); // price 2 + liquidity 2 + open 1, no agreement
});
test('weighted fallback and spread denominator use solid pools only',()=>{
 const s=summarizePools([pool(100,40000,'main'),pool(101,10000,'second'),
  ...Array.from({length:6},(_,i)=>pool(200,9000,'d'+i))],null,{open:true});
 assert.equal(s.weightedPrice,100.2);
 assert.ok(Math.abs(s.spreadPct-1/100.2*100)<1e-9);
 assert.equal(s.reasons[0],'price_no_ref');
 assert.equal(s.checks[0].pass,false); assert.equal(s.checks[1].pass,false);
});
test('thin real neighbours still compare (25% rule kept)',()=>{
 const s=summarizePools([pool(10,4000,'a'),pool(10.05,3000,'b')],10,{open:true});
 assert.notEqual(s.reasons[2],'pools_single');
});
test('printed percent never crosses a check threshold by rounding',()=>{
 for(const v of [.354,.3504,.754,1.004,2.004,.496,.4996,.3500001,0,.35,3.14159]){
  const d=percentDisplayDigits(v),r=Math.round(v*10**d)/10**d;
  for(const k of [.35,.5,.75,1,2]){
   assert.equal(r<=k,v<=k,`${v} vs ${k} at ${d}dp`);
   assert.equal(r<k,v<k,`${v} vs ${k} at ${d}dp`);}}
 assert.equal(percentDisplayDigits(.354),3);
 assert.equal(percentDisplayDigits(1.234),2);
 assert.ok(app.includes('Math.sign(n)*Math.round(Math.abs(Number(n))'),'negative percents round by magnitude');
});
test('Jupiter priceImpactPct is a 0..1 ratio, sent as percent points',()=>{
 assert.match(api,/impact>=0&&impact<=1\?impact\*100:null/);
 assert.doesNotMatch(api,/priceImpactPct:num\(j\.priceImpactPct\)/);
});
test('live readings cannot poison counts, reference or 24h change',()=>{
 assert.match(app,/summary\.poolsIndexed=a\.summary\.poolsIndexed/);
 // C1 stays removed: no streamed reference state, pools only, and the
 // G1 main-pool reserve still moves live.
 assert.ok(!app.includes('liveRef'),'no streamed reference state');
 assert.match(app,/if\(r\.kind!=='top'&&r\.kind!=='pool'\)return false/);
 assert.match(app,/r\.kind==='top'&&r\.reserve>0\?\{reserve:r\.reserve\}/);
 assert.match(app,/summarizePools\(pools,a\.rwa\?\.price,data\.market\)/);
 assert.match(app,/p\.change24h>-100/);
 assert.match(app,/replayLive\(selected\);notice=null/);
});
test('score display dashes and clocks follow the figure shown',()=>{
 for(const needle of ["const gapNum=s=>","const spreadNum=s=>","const reserveNum=v=>",
  "new Date(a.rwa.lastUpdated)","a.venues.fetchedAt",
  // Arbitration 2026-12-15: main-vs-median is recomputed against the
  // WINNING main price (out.summary), not blindly the incoming check's.
  "mainVsMedianPct:(out.summary.main.price-venues.medianPrice)/venues.medianPrice*100",
  "refStaleLine","price_no_ref","const plainLine=","noRefLine","pr>2||!hasOutsideRef(s)"]) assert.ok(app.includes(needle),needle);
 assert.match(api,/venues=v\?\{\.\.\.v,fetchedAt:/);
 assert.equal((app.match(/price_no_ref=v\[0\]/g)||[]).length,1);
 for(const lang of ['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th'])
  assert.ok(app.includes(`\n ${lang}:['`),lang);
});

test('gapClass really runs (old patch recursed into itself)',()=>{
 const line=app.split('\n').find(l=>l.startsWith('const gapClass='));
 const tone=app.split('\n').find(l=>l.startsWith('const gapTone='));
 const has=app.split('\n').find(l=>l.startsWith('const hasOutsideRef='));
 const gapClass=new Function(has+tone+line+';return gapClass')();
 assert.equal(gapClass({referenceKind:'coingecko_rwa_aggregate',deviationPct:.2}),'gap-close');
 assert.equal(gapClass({referenceKind:'coingecko_rwa_aggregate',deviationPct:2}),'gap-far');
 assert.equal(gapClass({referenceKind:'solana_liquidity_weighted',deviationPct:.2}),'');
 assert.match(app,/hasOutsideRef\(s\)\?pct\(bestDev,\[\.35,1\]\):'—'/,'best-pool gap dashes without an outside reference');
});
test('comparison wording is all-issuer RWA in 12 languages',()=>{
 const start=app.indexOf('// Comparison wording 2026-12-15');
 assert.ok(start>0 && start<app.indexOf('text();load();'),'final override before boot');
 const seg=app.slice(start,app.indexOf('text();load();',start));
 const json=seg.slice(seg.indexOf('Object.entries({')+15,seg.indexOf('})){')+1);
 const w=JSON.parse(json);
 assert.deepEqual(Object.keys(w),['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th']);
 for(const [l,v] of Object.entries(w)){
  assert.equal(Object.keys(v.t).length,16,l);
  assert.match(v.t.ladderRefRwa,/RWA/,l+' explains RWA once');
  assert.ok(v.t.candleSource.includes('{base}/{quote}'),l);
  assert.ok(v.t.driftLine.includes('{p}')&&v.t.driftLine.includes('{time}'),l);
  assert.ok(v.live.includes('{ref}'),l);
  assert.doesNotMatch(JSON.stringify(v),/combined token|token gabungan/i,l);}
 assert.match(w.en.t.ladderRefRwa,/all issuers of this stock or ETF, not this token alone/);
 assert.match(w.id.t.ladderRefRwa,/semua penerbit saham atau ETF ini, bukan token ini saja/);
 assert.match(api,/RWA aggregate across all issuers/);
 const ask=readFileSync(new URL('../ask-core.mjs',import.meta.url),'utf8');
 assert.match(ask,/RWA aggregate across all issuers/);
 assert.doesNotMatch(ask,/comparison price is a combined token price/);
});
