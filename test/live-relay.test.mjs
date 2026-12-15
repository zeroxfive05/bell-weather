import test from 'node:test'; import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createLiveRelay,liveReading,tradeReading} from '../live-relay.mjs';
import {ASSETS} from '../lib.mjs';
const mint=ASSETS[0].mint;
const g1=(over={})=>({c:'G1',n:'solana',ta:mint,p:361.35,pp:2.8,m:1,v:2,
 r:1931699,tr:1993740,pa:'pool-1',t:1797272397,...over});
const NOW=1797272400000;
const poolRow=(address,reserve,base=mint)=>({attributes:{address,
 base_token_price_usd:'362',reserve_in_usd:String(reserve)},
 relationships:{base_token:{data:{id:'solana_'+base}}}});
const poolsFetch=async(url,o)=>{assert.equal(o.headers['x-cg-pro-api-key'],'dummy');
 assert.ok(!String(url).includes('dummy'),'key never in a URL');
 return {ok:true,status:200,json:async()=>({data:[poolRow('pool-1',1900000),
  poolRow('pool-2',48000),poolRow('quote-pool',900000,'OtherMint111111111111111111111111111'),
  poolRow('dust-pool',50)]})}};
const IDENT={G1:JSON.stringify({channel:'OnchainSimpleTokenPrice'}),
 G2:JSON.stringify({channel:'OnchainTrade'}),C1:JSON.stringify({channel:'CGSimplePrice'})};

test('live reading: validated fields only, unknown tokens dropped',()=>{
 assert.deepEqual(liveReading(g1(),NOW),{kind:'top',asset:'tsla',price:361.35,reserve:1931699,
  totalReserve:1993740,pool:'pool-1',at:new Date(1797272397000).toISOString()});
 assert.equal(liveReading(g1({ta:'unknown'})),null);
 assert.equal(liveReading(g1({p:null})),null);
 assert.equal(liveReading(g1({c:'C1'})),null);
 assert.equal(liveReading({type:'welcome',sid:'x'}),null,'session ids never relayed');
 const pools=new Map([['pool-2','tsla']]);
 const g2={c:'G2',n:'solana',pa:'pool-2',pu:363.27,t:NOW-3000,tx:'hash',txf:'sender'};
 assert.deepEqual(tradeReading(g2,pools,NOW),{kind:'pool',asset:'tsla',price:363.27,
  pool:'pool-2',at:new Date(NOW-3000).toISOString()},'tx/sender never relayed');
 assert.equal(tradeReading({...g2,t:NOW-125*864e5},pools,NOW),null,
  'dead pool last trade is history, not live');
 assert.equal(tradeReading({...g2,pa:'never-asked'},pools,NOW),null);
 // C1 is the token's own combined coin price, main pool included, not
 // the REST RWA aggregate the score uses: no reader for it exists.
 assert.equal(liveReading({c:'C1',i:'tesla-xstock',vs:'usd',p:362.69,t:NOW/1000}),null,
  'a C1 frame is never a reference');
});

test('one shared upstream, selected token only, unset and close with no watchers',async()=>{
 const sent=[]; let onMessage,closes=0,connects=0;
 const relay=createLiveRelay({key:'dummy',fetchImpl:poolsFetch,now:()=>NOW,connect:async(url,o)=>{connects++;
   assert.equal(o.headers['x-cg-pro-api-key'],'dummy','key in server header only');
   assert.ok(!url.includes('dummy'),'key never in the URL');
   onMessage=o.onMessage;
   return {send:t=>sent.push(JSON.parse(t)),close:()=>closes++}}});
 const a=[],b=[];
 const offA=relay.subscribe('tsla','1.1.1.1',r=>a.push(r));
 const offB=relay.subscribe('tsla','2.2.2.2',r=>b.push(r));
 await new Promise(r=>setTimeout(r,10));
 assert.equal(connects,1,'shared socket, not one per browser');
 assert.deepEqual(sent.filter(m=>m.command==='subscribe').map(m=>m.identifier),
  [IDENT.G1,IDENT.G2],'pools only: CGSimplePrice is never subscribed');
 for(const identifier of [IDENT.G1,IDENT.G2])
  onMessage(JSON.stringify({type:'confirm_subscription',identifier}));
 await new Promise(r=>setTimeout(r,10));
 const data=ident=>sent.filter(m=>m.command==='message'&&m.identifier===ident)
  .map(m=>JSON.parse(m.data));
 assert.ok(data(IDENT.G1).every(d=>d['network_id:token_addresses']
   .every(x=>x==='solana:'+mint)),'only the selected token, never the catalog');
 assert.deepEqual(data(IDENT.C1),[],'no coin subscription, no C1 credits');
 assert.deepEqual(new Set(data(IDENT.G2).flatMap(d=>d['network_id:pool_addresses'])),
  new Set(['solana:pool-1','solana:pool-2']),
  'every eligible base pool; quote and dust pools never subscribed');
 onMessage(JSON.stringify(g1()));
 onMessage(JSON.stringify({c:'G2',n:'solana',pa:'pool-2',pu:363.27,t:NOW-3000}));
 onMessage(JSON.stringify({c:'C1',i:'tesla-xstock',vs:'usd',p:362.69,t:NOW/1000}));
 assert.equal(a.length,2,'a stray C1 frame reaches no browser'); assert.equal(b.length,2);
 assert.deepEqual(a.map(r=>r.kind),['top','pool']);
 offA(); offB();
 assert.ok(sent.some(m=>m.command==='message'&&JSON.parse(m.data).action==='unset_tokens'));
 assert.ok(sent.some(m=>m.command==='message'&&JSON.parse(m.data).action==='unset_pools'));
 assert.equal(closes,1,'no watchers, no credits');
 relay.close();
});

test('caps: per-ip and total, no key means no stream',async()=>{
 const relay=createLiveRelay({key:'dummy',maxPerIp:1,fetchImpl:poolsFetch,
  connect:async()=>({send:()=>{},close:()=>{}})});
 assert.ok(relay.subscribe('tsla','1.1.1.1',()=>{}));
 assert.equal(relay.subscribe('nvda','1.1.1.1',()=>{}),null);
 assert.equal(relay.subscribe('nope','3.3.3.3',()=>{}),null);
 relay.close();
 assert.equal(createLiveRelay({}).subscribe('tsla','1.1.1.1',()=>{}),null);
});

test('client guards: race, unknown pool, host without route, honest label',()=>{
 const s=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 assert.match(s,/r\?\.asset!==id/,'late token never paints');
 assert.match(s,/unknown pool: REST stays in charge/);
 assert.match(s,/liveDeadUntil=Date\.now\(\)\+jitter\(300000\)/,'bounded cooldown on REST, no retry storm, no session death');
 assert.match(s,/visibilitychange/);
 assert.match(s,/summarizePools\(pools,a\.rwa\?\.price,data\.market\)/,
  'live pools are always scored against the REST RWA reference');
 assert.ok(!s.includes('liveRef'),'no streamed reference state in the client');
 assert.match(s,/r\.kind!=='top'&&r\.kind!=='pool'/,'pools only over SSE');
 assert.match(s,/eligible pool prices and money in the main pool update when they trade; money in other pools is from the/,
  'label: G1 main reserve live, other reserves REST');
 assert.match(s,/never go backwards/);
 // Source arbitration 2026-12-15 replaced the blind `d.asset.venues ??
 // old.venues`: the opened token's check goes through arbitrateAsset,
 // where the median with the newer fetchedAt wins -- the fresh check
 // still replaces the 30-minute depth copy, and a late or cached copy
 // can no longer walk it backwards (run for real in
 // source-arbitration-focus.test.mjs).
 assert.ok(s.includes('data.assets[i]=arbitrateAsset(old,{...d.asset,catalog:old.catalog,'),
  'opened token check is arbitrated per metric');
 assert.match(s,/const venues=readingAt\(other\.venues\?\.fetchedAt\)>readingAt\(out\.venues\?\.fetchedAt\)/,
  'opened token median replaces the depth copy, newer fetchedAt only');
 assert.match(s,/\{rest\}/,'pool money keeps its REST clock');
 for(const l of ['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th'])
  assert.match(s,new RegExp(l+":\\{live:'"),l+' live line');
 assert.ok(!/stream\.coingecko|x-cg-pro-api-key/.test(s),'key and upstream never in browser code');
});

test('serverless /api/live is 204, never a retry storm',async()=>{
 const {createApi}=await import('../api-core.mjs');
 const r=await createApi({key:'dummy'}).handle('/api/live',new URLSearchParams({asset:'tsla'}));
 assert.equal(r.statusCode,204);
});
