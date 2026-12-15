import test from 'node:test'; import assert from 'node:assert/strict';
import {createLiveRelay} from '../live-relay.mjs';
import * as wsClient from '../ws-client.mjs';
import {ASSETS} from '../lib.mjs';
// Relay leftovers 2026-12-15: partial confirm, discovery concurrency,
// host clock skew. Stubs only: no network, no real key.
const NOW=1797272400000, mint=ASSETS[0].mint, sleep=ms=>new Promise(r=>setTimeout(r,ms));
const G1=JSON.stringify({channel:'OnchainSimpleTokenPrice'});
const G2=JSON.stringify({channel:'OnchainTrade'});
const noPools=async()=>({ok:true,status:200,json:async()=>({data:[]})});
const subscribes=(sent,ident)=>sent.map(s=>JSON.parse(s))
 .filter(m=>m.command==='subscribe'&&m.identifier===ident).length;
// Loaded box: wait for the state, never for a guessed number of windows.
const until=async(fn,ms=3000)=>{const t0=Date.now();
 while(!fn()&&Date.now()-t0<ms)await sleep(5); return fn()};

test('partial confirm: only the silent channel is re-subscribed, bounded',async()=>{
 const sent=[]; let onMessage,closes=0;
 const relay=createLiveRelay({key:'dummy',fetchImpl:noPools,now:()=>NOW,confirmMs:80,
  connect:async(url,o)=>{onMessage=o.onMessage;
   return {send:s=>sent.push(s),close:()=>closes++}}});
 relay.subscribe('tsla','1.1.1.1',()=>{});
 await sleep(5);
 onMessage(JSON.stringify({type:'confirm_subscription',identifier:G1}));
 assert.ok(await until(()=>subscribes(sent,G2)>=2),'silent G2 asked again');
 assert.equal(subscribes(sent,G1),1,'the channel that answered is left alone');
 assert.equal(closes,0,'a working channel is never torn down for a silent one');
 assert.ok(await until(()=>subscribes(sent,G2)>=3));
 await sleep(400); // several more windows, G2 still silent
 assert.equal(subscribes(sent,G2),3,'retries are bounded, not a subscribe storm');
 assert.equal(relay.stats().upstream,true);
 relay.close();
});

test('partial confirm: a late confirm stops the retries',async()=>{
 const sent=[]; let onMessage;
 const relay=createLiveRelay({key:'dummy',fetchImpl:noPools,now:()=>NOW,confirmMs:80,
  connect:async(url,o)=>{onMessage=o.onMessage;
   return {send:s=>sent.push(s),close:()=>{}}}});
 relay.subscribe('tsla','1.1.1.1',()=>{});
 await sleep(5);
 onMessage(JSON.stringify({type:'confirm_subscription',identifier:G1}));
 assert.ok(await until(()=>subscribes(sent,G2)>=2));
 onMessage(JSON.stringify({type:'confirm_subscription',identifier:G2}));
 const asked=subscribes(sent,G2);
 await sleep(400);
 assert.equal(subscribes(sent,G2),asked,'nothing more asked once both answered');
 relay.close();
});

test('pool discovery: concurrency capped, the queue still drains',async()=>{
 const gates=[]; let started=0,active=0,peak=0;
 const relay=createLiveRelay({key:'dummy',now:()=>NOW,maxPerIp:50,
  maxOpensPerMinute:100,confirmMs:60000,
  fetchImpl:()=>{started++;active++;peak=Math.max(peak,active);
   return new Promise(r=>gates.push(()=>{active--;
    r({ok:true,status:200,json:async()=>({data:[]})})}))},
  connect:async()=>({send:()=>{},close:()=>{}})});
 const ids=ASSETS.slice(0,10).map(a=>a.id);
 for(const id of ids)relay.subscribe(id,'1.1.1.1',()=>{});
 await sleep(20);
 assert.equal(started,4,'ten new tokens are not ten simultaneous REST calls');
 while(gates.length){gates.shift()();await sleep(5)}
 await sleep(20);
 assert.equal(started,10,'every queued token still gets its pool list');
 assert.ok(peak<=4,`peak concurrency ${peak}`);
 relay.close();
});

test('pool discovery: a 429 stops the queue, queued tokens never fetch',async()=>{
 let calls=0,release;
 const relay=createLiveRelay({key:'dummy',now:()=>NOW,maxPerIp:50,
  maxOpensPerMinute:100,confirmMs:60000,maxDiscovery:1,
  fetchImpl:()=>{calls++;
   return new Promise(r=>{release=()=>r({ok:false,status:429,json:async()=>({})})})},
  connect:async()=>({send:()=>{},close:()=>{}})});
 for(const id of ASSETS.slice(0,5).map(a=>a.id))relay.subscribe(id,'1.1.1.1',()=>{});
 await sleep(20); assert.equal(calls,1);
 release(); await sleep(30);
 assert.equal(calls,1,'cooldown is rechecked when a queued job starts');
 relay.close();
});

test('host clock skew: upstream Date calibrates staleness, stale stays stale',async()=>{
 let onMessage;
 const relay=createLiveRelay({key:'dummy',fetchImpl:noPools,now:()=>NOW,confirmMs:60000,
  // host 90s slow: upstream clock is 90s ahead of ours
  connect:async(url,o)=>{onMessage=o.onMessage;
   return {send:()=>{},close:()=>{},clockOffsetMs:90000}}});
 const got=[]; relay.subscribe('tsla','1.1.1.1',r=>got.push(r));
 await sleep(10);
 const g1=(t,p)=>JSON.stringify({c:'G1',n:'solana',ta:mint,p,r:1931699,pa:'pool-1',t});
 onMessage(g1(NOW/1000+90,362)); // fresh upstream, 90s "future" locally
 assert.deepEqual(got.map(r=>r.price),[362],'fresh reading survives a slow host');
 onMessage(g1(NOW/1000+90-3600,300)); // an hour old upstream
 assert.deepEqual(got.map(r=>r.price),[362],'calibration never dresses history as live');
 relay.close();
});

test('clock offset from upgrade head: present, missing, absurd',()=>{
 const clockOffsetFromHead=wsClient.clockOffsetFromHead;
 assert.equal(typeof clockOffsetFromHead,'function');
 const head='HTTP/1.1 101 Switching Protocols\r\nDate: '+
  new Date(NOW+90000).toUTCString()+'\r\nUpgrade: websocket';
 assert.equal(clockOffsetFromHead(head,NOW),90000);
 assert.equal(clockOffsetFromHead('HTTP/1.1 101 Switching Protocols',NOW),0,
  'no Date header, no calibration');
 assert.equal(clockOffsetFromHead('HTTP/1.1 101\r\nDate: '+
  new Date(NOW+86400000).toUTCString(),NOW),0,'a day of skew is not believed');
 assert.equal(clockOffsetFromHead('HTTP/1.1 101\r\nDate: nonsense',NOW),0);
});
