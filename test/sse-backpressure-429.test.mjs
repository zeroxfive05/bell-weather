import test from 'node:test'; import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {createLiveRelay} from '../live-relay.mjs';
import {ASSETS} from '../lib.mjs';

// SSE backpressure + 429 close audit 2026-12-15. Stubs only, no network.
// CoinGecko documents no WebSocket close code for a limit (docs checked
// 2026-12-15: ping/pong and reconnect-with-backoff only), so the relay
// halts only on an unambiguous limit signal, never on a plain close.
const mint=ASSETS[0].mint, NOW=1797272400000;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const IDENT={G1:JSON.stringify({channel:'OnchainSimpleTokenPrice'}),
 G2:JSON.stringify({channel:'OnchainTrade'})};
const row=(address,reserve)=>({attributes:{address,base_token_price_usd:'362',
 reserve_in_usd:String(reserve)},
 relationships:{base_token:{data:{id:'solana_'+mint}}}});
const fetchImpl=async()=>({ok:true,status:200,
 json:async()=>({data:[row('pool-1',1900000),row('pool-2',48000)]})});

function stub(options={}){
 let onMessage,onClose,connects=0,closes=0; const lines=[];
 const relay=createLiveRelay({key:'dummy',fetchImpl,now:()=>NOW,
  log:s=>lines.push(s),...options,
  connect:options.connect||(async(url,o)=>{connects++;
   onMessage=o.onMessage; onClose=o.onClose;
   return {send:()=>{},close:()=>closes++}})});
 return {relay,lines,connects:()=>connects,closes:()=>closes,
  emit:m=>onMessage(JSON.stringify(m)),closeUp:c=>onClose(c)};
}
async function confirmed(s){
 await sleep(10);
 for(const identifier of Object.values(IDENT))
  s.emit({type:'confirm_subscription',identifier});
 await sleep(10);
}
// A response whose socket never drains until the test says so: every
// write is accepted into Node's buffer and answers false, exactly what
// a stalled phone behind a load balancer does to http.ServerResponse.
function slowRes(){
 const res=new EventEmitter();
 res.chunks=[]; res.head=null; res.ended=false; res.draining=false;
 res.socket={setNoDelay:()=>{}};
 res.writeHead=(s,h)=>{res.head={s,h}};
 res.write=c=>{res.chunks.push(String(c)); return res.draining};
 res.end=c=>{if(c)res.chunks.push(String(c)); res.ended=true};
 return res;
}
const openSse=(relay,res,ip='1.1.1.1')=>{
 const req=new EventEmitter(); req.method='GET'; req.headers={};
 req.socket={remoteAddress:ip};
 assert.equal(relay.handle(req,res,new URL('http://x/api/live?asset=tsla'),{ip}),true);
 return req;
};
const events=res=>res.chunks.filter(c=>c.startsWith('data: '))
 .map(c=>JSON.parse(c.slice(6)));

test('SSE backpressure: a stalled client buffers the latest reading, not the flood',async t=>{
 const s=stub({heartbeatMs:5}); t.after(()=>s.relay.close()); const res=slowRes();
 openSse(s.relay,res); await confirmed(s);
 // 5,000 real-shaped G2 trades on one pool plus a G1 top, all inside
 // the two-minute receipt bound and strictly monotonic, so every one
 // is deliverable. Before the fix every one was written into the
 // stalled socket's buffer (and a ping every heartbeat on top).
 for(let i=0;i<5000;i++)
  s.emit({c:'G2',n:'solana',pa:'pool-2',pu:300+i/1000,t:NOW-100000+i*10});
 s.emit({c:'G1',n:'solana',ta:mint,p:361.35,r:1931699,tr:1993740,
  pa:'pool-1',t:NOW/1000-3});
 await sleep(40); // several heartbeats into the same stalled socket
 assert.ok(res.chunks.length<=3,
  `stalled socket got ${res.chunks.length} writes, not one per trade/ping`);
 // The client drains: it gets the latest state per slot, once.
 res.draining=true; res.emit('drain');
 const got=events(res);
 assert.ok(got.length<=3,`drain flushed ${got.length} events, not the flood`);
 const pool=got.filter(r=>r.kind==='pool').at(-1);
 assert.equal(pool.price,300+4999/1000,'the latest trade, not an old one');
 assert.equal(pool.at,new Date(NOW-100000+4999*10).toISOString());
 assert.equal(got.filter(r=>r.kind==='top').at(-1)?.price,361.35,
  'the other slot is not lost behind the flood');
 // And the stream is live again afterwards, not wedged.
 s.emit({c:'G2',n:'solana',pa:'pool-2',pu:310,t:NOW-1000});
 assert.equal(events(res).at(-1).price,310);
 s.relay.close();
});

test('429 close frame is a hard stop, a plain restart close is not',async t=>{
 const s=stub(); t.after(()=>s.relay.close()); s.relay.subscribe('tsla','1.1.1.1',()=>{});
 await confirmed(s);
 s.closeUp({code:1013,reason:'429 Too Many Requests'});
 assert.equal(s.relay.stats().halted,true,'explicit limit close halts the lane');
 assert.equal(s.relay.subscribe('nvda','2.2.2.2',()=>{}),null,'REST stays in charge');
 assert.equal(s.lines.length,1); assert.ok(!s.lines[0].includes('dummy'));
 await sleep(1400); // past the first reconnect backoff, jitter included
 assert.equal(s.connects(),1,'a 429 close is never retried, at any rate');
 s.relay.close();

 // Deployments/reboots are documented normal disconnects: no limit
 // words, no halt, backoff reconnect stays armed.
 const r=stub(); t.after(()=>r.relay.close()); r.relay.subscribe('tsla','1.1.1.1',()=>{});
 await confirmed(r);
 r.closeUp({code:1012,reason:'service restart'});
 assert.equal(r.relay.stats().halted,false,'a restart is not a limit');
 r.relay.close();
});

test('429 as a control message halts; ping epochs and price data never do',async t=>{
 const s=stub(); t.after(()=>s.relay.close()); const got=[];
 s.relay.subscribe('tsla','1.1.1.1',x=>got.push(x));
 await confirmed(s);
 // The probe false positive of 2026-12-15: a ping epoch that merely
 // contains the digits 429, and a real price near 429.
 s.emit({type:'ping',message:1797272429});
 s.emit({c:'G1',n:'solana',ta:mint,p:429.5,r:1931699,pa:'pool-1',t:NOW/1000-3});
 assert.equal(s.relay.stats().halted,false,'digits in data are not a limit');
 assert.equal(got.length,1,'the price still reached the browser');
 s.emit({type:'disconnect',reason:'rate limit exceeded',reconnect:false});
 assert.equal(s.relay.stats().halted,true,'explicit limit message halts');
 assert.equal(s.closes(),1,'the upstream socket is closed, not left pinging');
 assert.equal(s.relay.stats().upstream,false);
 s.relay.close();

 const e=stub(); t.after(()=>e.relay.close()); e.relay.subscribe('tsla','1.1.1.1',()=>{});
 await confirmed(e);
 e.emit({error:{code:429,message:'slow down'}});
 assert.equal(e.relay.stats().halted,true,'a numeric 429 error halts too');
 e.relay.close();
});

test('a 429 ends the streams already open, not just the next visitor',async t=>{
 let connects=0;
 const s=stub({heartbeatMs:5,connect:async()=>{connects++;
  const e=new Error('upgrade HTTP 429'); e.status=429; throw e}}); t.after(()=>s.relay.close());
 const res=slowRes(); res.draining=true;
 openSse(s.relay,res);
 await sleep(40);
 assert.equal(connects,1);
 assert.equal(s.relay.stats().halted,true);
 assert.equal(res.ended,true,
  'the open stream ends now, not after 150s of heartbeats with no upstream');
 assert.equal(s.relay.stats().clients,0,'cap slots freed at once');
 const n=res.chunks.length; await sleep(30);
 assert.equal(res.chunks.length,n,'no heartbeat after the halt');
 s.relay.close();
});
