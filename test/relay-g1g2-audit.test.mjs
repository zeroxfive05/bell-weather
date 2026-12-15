import test from 'node:test'; import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createLiveRelay,liveReading} from '../live-relay.mjs';
import {ASSETS} from '../lib.mjs';
// Relay G1/G2 audit 2026-12-15. Stubs only: no network, no real key.
const NOW=1797272400000, mint=ASSETS[0].mint, sleep=ms=>new Promise(r=>setTimeout(r,ms));
const g1=(t,p=361.35)=>({c:'G1',n:'solana',ta:mint,p,r:1931699,pa:'pool-1',t});
const noPools=async()=>({ok:true,status:200,json:async()=>({data:[]})});

test('G1: send-time bound, a future reading cannot poison the pool',()=>{
 assert.ok(liveReading(g1(NOW/1000-3),NOW));
 assert.equal(liveReading(g1(NOW/1000-3600),NOW),null,'hour-old snapshot is not live');
 assert.equal(liveReading(g1(NOW/1000+86400),NOW),null,
  'future at would make the client reject every real reading after it');
});

test('relay last: monotonic per slot and replay expires',async()=>{
 let clock=NOW,onMessage;
 const relay=createLiveRelay({key:'dummy',fetchImpl:noPools,now:()=>clock,
  connect:async(url,o)=>{onMessage=o.onMessage;return {send:()=>{},close:()=>{}}}});
 const got=[]; const off=relay.subscribe('tsla','1.1.1.1',r=>got.push(r));
 await sleep(10);
 onMessage(JSON.stringify(g1(NOW/1000,362)));
 onMessage(JSON.stringify(g1(NOW/1000-10,300))); // out of order
 assert.deepEqual(got.map(r=>r.price),[362],'older reading never overwrites last');
 off(); clock=NOW+10*60000;
 const late=[]; const off2=relay.subscribe('tsla','2.2.2.2',r=>late.push(r));
 assert.deepEqual(late,[],'ten-minute-old last is history, REST covers it');
 off2(); relay.close();
});

test('upstream closed in the upgrade buffer is not believed forever',async()=>{
 const relay=createLiveRelay({key:'dummy',fetchImpl:noPools,now:()=>NOW,
  connect:async(url,o)=>{o.onClose({code:1006}); // close frame before the .then
   return {send:()=>{},close:()=>{}}}});
 relay.subscribe('tsla','1.1.1.1',()=>{});
 await sleep(10);
 assert.equal(relay.stats().upstream,false,'dead socket must not block reconnect');
 relay.close();
});

test('viewer leaves during connect: socket closed, nothing watched',async()=>{
 let release,closes=0;
 const relay=createLiveRelay({key:'dummy',fetchImpl:noPools,now:()=>NOW,
  connect:()=>new Promise(r=>{release=()=>r({send:()=>{},close:()=>closes++})})});
 const off=relay.subscribe('tsla','1.1.1.1',()=>{});
 off(); release(); await sleep(10);
 assert.equal(closes,1); assert.equal(relay.stats().upstream,false);
 relay.close();
});

test('no confirm at all: socket torn down instead of pinging forever',async()=>{
 let closes=0;
 const relay=createLiveRelay({key:'dummy',fetchImpl:noPools,now:()=>NOW,confirmMs:30,
  connect:async()=>({send:()=>{},close:()=>closes++})});
 relay.subscribe('tsla','1.1.1.1',()=>{});
 await sleep(80);
 assert.equal(closes,1); assert.equal(relay.stats().upstream,false);
 relay.close();
});

test('G2 cap: only the 8 pools the screen can show are subscribed',async()=>{
 const rows=Array.from({length:20},(_,i)=>({attributes:{address:'pool-'+i,
   base_token_price_usd:'362',reserve_in_usd:String(100000-i*1000)},
  relationships:{base_token:{data:{id:'solana_'+mint}}}}));
 let onMessage;
 const relay=createLiveRelay({key:'dummy',now:()=>NOW,
  fetchImpl:async()=>({ok:true,status:200,json:async()=>({data:rows})}),
  connect:async(url,o)=>{onMessage=o.onMessage;return {send:()=>{},close:()=>{}}}});
 relay.subscribe('tsla','1.1.1.1',()=>{});
 await sleep(20);
 onMessage(JSON.stringify({type:'confirm_subscription',
  identifier:JSON.stringify({channel:'OnchainTrade'})}));
 await sleep(20);
 assert.equal(relay.stats().pools,8,
  'pools 9-20 are rejected by the client and only starve the 90-pool cap');
 relay.close();
});

test('ws client: handshake and fragment bounds',()=>{
 const s=readFileSync(new URL('../ws-client.mjs',import.meta.url),'utf8');
 assert.match(s,/handshake/,'a silent upgrade cannot hang connecting forever');
 assert.match(s,/frag\.bytes/,'fragments capped in total, not only per frame');
 assert.ok(!/console\.(log|error)/.test(s),'upstream client never logs headers');
 const r=readFileSync(new URL('../live-relay.mjs',import.meta.url),'utf8');
 assert.ok(!/log\([^)]*key/.test(r),'relay log lines never carry the key');
});
