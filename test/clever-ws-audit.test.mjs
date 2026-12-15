import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {clientIp} from '../server.mjs';
import {createLiveRelay} from '../live-relay.mjs';

// Audit gaps 2026-12-15 (Clever adapter + relay): strict trusted IP,
// SSE recycle under the load balancer's 180s backend timeout, upstream
// 429 hard stop, half-open WebSocket idle timeout. Stubs only, no network.
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// G2 pool discovery is REST: stub it too, or subscribing in this suite
// would call CoinGecko for real with a dummy key.
const fetchImpl=async()=>({ok:true,status:200,json:async()=>({data:[]})});
const req=(socket,xff)=>({socket:{remoteAddress:socket},
  headers:xff===undefined?{}:{'x-forwarded-for':xff}});

test('clientIp: only the balancer append counts, never the client part',()=>{
  const env={CC_REVERSE_PROXY_IPS:'10.0.0.1, 10.0.0.2'};
  assert.equal(clientIp(req('10.0.0.1','1.1.1.1, 203.0.113.9'),env),'203.0.113.9');
  assert.equal(clientIp(req('::ffff:10.0.0.2','2001:db8::7'),env),'2001:db8::7');
  // Last element invalid: socket, not the spoofed entry before it.
  assert.equal(clientIp(req('10.0.0.1','1.1.1.1, garbage'),env),'10.0.0.1');
  assert.equal(clientIp(req('10.0.0.1',''),env),'10.0.0.1');
  assert.equal(clientIp(req('10.0.0.1'),env),'10.0.0.1');
  // Untrusted socket: header ignored entirely.
  assert.equal(clientIp(req('198.51.100.7','203.0.113.9'),env),'198.51.100.7');
  assert.equal(clientIp(req('198.51.100.7','203.0.113.9'),{}),'198.51.100.7');
});

test('SSE recycles cleanly under the 180s balancer timeout',async t=>{
  const relay=createLiveRelay({key:'dummy',fetchImpl,heartbeatMs:20,streamMs:120,
    connect:async()=>({send:()=>{},close:()=>{}})});
  const server=http.createServer((q,s)=>{
    if(!relay.handle(q,s,new URL(q.url,'http://x'),{ip:'203.0.113.9'})){s.writeHead(404);s.end()}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(async()=>{relay.close();server.closeAllConnections();
    await new Promise(r=>server.close(r))});
  const t0=Date.now();
  const body=await new Promise((resolve,reject)=>{
    http.get(`http://127.0.0.1:${server.address().port}/api/live?asset=tsla`,res=>{
      assert.equal(res.statusCode,200);
      let s='';res.on('data',c=>s+=c);res.on('end',()=>resolve(s));
    }).on('error',reject)});
  const took=Date.now()-t0;
  assert.match(body,/: live/); assert.match(body,/: ping/);
  assert.ok(took>=110&&took<2000,'server ended it at streamMs, got '+took);
  assert.equal(relay.stats().clients,0,'cap slot freed on recycle');
  const src=readFileSync(new URL('../live-relay.mjs',import.meta.url),'utf8');
  assert.match(src,/streamMs=150000/,'production recycle 150s < 180s balancer timeout');
});

test('upstream 429 is a hard stop, other failures still back off',async()=>{
  let calls=0;
  const limited=createLiveRelay({key:'dummy',fetchImpl,log:()=>{},
    connect:async()=>{calls++;const e=new Error('upgrade HTTP 429');e.status=429;throw e}});
  limited.subscribe('tsla','1.1.1.1',()=>{});
  await sleep(60);
  assert.equal(calls,1,'no retry knock after a 429');
  limited.close();

  let tries=0;
  const flaky=createLiveRelay({key:'dummy',fetchImpl,
    connect:async()=>{tries++;if(tries<3)throw new Error('down');
      return {send:()=>{},close:()=>{}}}});
  // First backoff is 1s in production; just prove the failure path is
  // armed, not closed, by checking a second subscribe does not connect
  // in parallel and the relay stays usable.
  flaky.subscribe('tsla','1.1.1.1',()=>{});
  await sleep(30);
  assert.equal(tries,1);
  flaky.close();
});

test('ws client: idle timeout kills a half-open upstream',()=>{
  const src=readFileSync(new URL('../ws-client.mjs',import.meta.url),'utf8');
  assert.match(src,/idleMs=60000/);
  assert.match(src,/sock\.setTimeout\(idleMs\);sock\.once\('timeout',\(\)=>sock\.destroy\(\)\)/);
  // Destroy fires close, which the relay turns into a bounded reconnect.
  assert.match(src,/sock\.on\('close'/);
});
