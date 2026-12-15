import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {createTickerOwlServer} from '../server.mjs';
import {createLiveRelay} from '../live-relay.mjs';
import {ASSETS} from '../lib.mjs';

// Clever adapter + live relay together (2026-12-15). Local stubs only:
// the upstream WebSocket is faked, no key and no network leave the test.
// The point is the seams the two patches could not test alone -- the SSE
// route must bypass compression and the api-core rate limit, and the
// relay's per-IP cap must use the trusted-proxy client IP, not the load
// balancer socket (which would make 4-per-IP a global cap of 4).

const KEY='dummy-server-only-key';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

function stubRelay(options={}){
  let onMessage=null, closes=0;
  // fetchImpl too: a relay that discovers pools over REST (G2) must
  // still spend nothing real in this suite. The G1 relay ignores it.
  const relay=createLiveRelay({key:KEY,heartbeatMs:60,
    fetchImpl:async()=>({ok:true,status:200,json:async()=>({data:[]})}),...options,
    connect:async(url,o)=>{
      assert.equal(o.headers['x-cg-pro-api-key'],KEY,'key in a server header only');
      assert.ok(!url.includes(KEY),'key never in the upstream URL');
      onMessage=o.onMessage;
      return {send:()=>{},close:()=>closes++};
    }});
  return {relay,emit:m=>onMessage?.(JSON.stringify(m)),closes:()=>closes};
}

async function boot(t,{live,env={},seen=[],timeouts=null}={}){
  const api={mode:'public',
    async handle(path,params,{ip}){
      seen.push({path,ip});
      if(path==='/api/health') return {statusCode:200,headers:{'content-type':'application/json','cache-control':'no-store'},body:'{"ok":true}'};
      if(path==='/api/live') return {statusCode:204,headers:{'cache-control':'no-store'},body:''};
      if(path==='/api/check') return {statusCode:200,
        headers:{'content-type':'application/json','cache-control':'no-store'},
        body:JSON.stringify({ok:true,pad:'y'.repeat(2000)})};
      return null;
    },
    async ask(){ return {statusCode:200,headers:{},body:'{}'}; }};
  const server=createTickerOwlServer({api,live,env});
  if(timeouts) Object.assign(server,timeouts); // before listen, as in production
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(async()=>{ live?.close(); server.closeAllConnections();
    await new Promise(r=>server.close(r)); });
  return {server,base:`http://127.0.0.1:${server.address().port}`,seen};
}

// One SSE client: collects text as it arrives, never waits for the end
// unless the test asks for it.
function stream(base,path,headers={}){
  return new Promise((resolve,reject)=>{
    const req=http.get(base+path,{headers},res=>{
      let text='', ended=false;
      const waiters=[];
      const wake=()=>{ for(let i=waiters.length-1;i>=0;i--)
        if(waiters[i].done()){ waiters[i].resolve(); waiters.splice(i,1); } };
      res.on('data',c=>{ text+=c; wake(); });
      res.on('end',()=>{ ended=true; wake(); });
      const until=(done,label)=>new Promise((res2,rej2)=>{
        if(done()) return res2();
        const w={done,resolve:res2}; waiters.push(w);
        setTimeout(()=>rej2(new Error('timed out waiting for '+label+
          '; got '+JSON.stringify(text))),4000);
      });
      resolve({req,res,text:()=>text,ended:()=>ended,
        waitFor:s=>until(()=>text.includes(s),s),
        waitEnd:()=>until(()=>ended,'end of stream')});
    });
    req.on('error',reject);
  });
}

test('Clever live: SSE uncompressed and unbuffered, trusted IP cap, no api-core',async t=>{
  const {relay,emit}=stubRelay({maxPerIp:1});
  // The test socket stands in for Clever's load balancer.
  // requestTimeout bounds receiving a request, not streaming a response;
  // shrink it so the stream below proves it by outliving it.
  const {base,seen}=await boot(t,{live:relay,
    env:{CC_REVERSE_PROXY_IPS:'127.0.0.1'},
    timeouts:{headersTimeout:200,requestTimeout:400}});

  const a=await stream(base,'/api/live?asset=tsla',
    {'accept-encoding':'br, gzip','x-forwarded-for':'1.1.1.1, 203.0.113.9'});
  assert.equal(a.res.statusCode,200);
  assert.equal(a.res.headers['content-type'],'text/event-stream');
  assert.equal(a.res.headers['content-encoding'],undefined,
    'SSE is never brotli/gzip, even when the browser offers both');
  assert.equal(a.res.headers['content-length'],undefined,'a stream has no length');
  assert.equal(a.res.headers['x-accel-buffering'],'no');
  assert.equal(a.res.headers['cache-control'],'no-store, no-transform');
  assert.equal(a.res.headers['netlify-cdn-cache-control'],undefined);
  await a.waitFor(': live'); // first bytes before any upstream message

  // Same trusted client again: the per-IP cap ends it at once. A different
  // client behind the same balancer socket still gets in -- the cap is
  // per visitor, not a global 1 (4 in production).
  const again=await stream(base,'/api/live?asset=tsla',
    {'x-forwarded-for':'5.5.5.5, 203.0.113.9'});
  await again.waitEnd();
  const b=await stream(base,'/api/live?asset=tsla',
    {'x-forwarded-for':'203.0.113.10'});
  await b.waitFor(': live');
  assert.equal(b.ended(),false,'second visitor not capped by the balancer socket');
  assert.equal(relay.stats().clients,2);

  await sleep(20); // let the stub upstream connect
  emit({type:'confirm_subscription'});
  emit({c:'G1',n:'solana',ta:ASSETS[0].mint,p:364.08,r:1931699,tr:1993740,
    pa:'pool-1',t:Math.floor(Date.now()/1000),sid:'upstream-session'});
  await a.waitFor('"price":364.08');
  await b.waitFor('"price":364.08');
  assert.ok(!a.text().includes(KEY),'key never reaches a browser');
  assert.ok(!a.text().includes('upstream-session'),'upstream session id never relayed');
  assert.ok(!JSON.stringify(a.res.headers).includes(KEY));

  // Still streaming well past requestTimeout, heartbeats included.
  await sleep(700);
  assert.equal(a.ended(),false,'requestTimeout does not cut an SSE response');
  assert.match(a.text(),/: ping/);
  assert.deepEqual(seen,[],'/api/live never spends the api-core rate limit or its 204');

  // The ordinary API still goes through api-core with the same trusted IP
  // and still compresses: only the stream is exempt.
  const check=await new Promise((resolve,reject)=>{
    http.get(base+'/api/check?asset=tsla',
      {headers:{'accept-encoding':'gzip','x-forwarded-for':'1.1.1.1, 203.0.113.9'}},
      res=>{ res.resume(); res.on('end',()=>resolve(res)); }).on('error',reject);
  });
  assert.equal(check.headers['content-encoding'],'gzip');
  assert.deepEqual(seen,[{path:'/api/check',ip:'203.0.113.9'}]);

  // Bad asset and wrong method are the relay's own answers, unstored.
  for(const [path,method] of [['/api/live?asset=nope','GET'],['/api/live?asset=tsla','POST']]){
    const r=await new Promise((resolve,reject)=>{
      const req=http.request(base+path,{method},res=>{
        let s=''; res.on('data',c=>s+=c); res.on('end',()=>resolve({res,s})); });
      req.on('error',reject); req.end();
    });
    assert.equal(r.res.statusCode,400,path+' '+method);
    assert.equal(r.res.headers['cache-control'],'no-store');
    assert.ok(!r.s.includes(KEY));
  }

  // Shutdown ends the streams instead of hanging server.close().
  relay.close();
  await a.waitEnd(); await b.waitEnd();
  assert.equal(relay.stats().clients,0);
});

test('Clever live: untrusted forwarded header cannot buy extra streams',async t=>{
  const {relay}=stubRelay({maxPerIp:1});
  const {base}=await boot(t,{live:relay,env:{}}); // no CC_REVERSE_PROXY_IPS
  const a=await stream(base,'/api/live?asset=tsla',{'x-forwarded-for':'203.0.113.9'});
  await a.waitFor(': live');
  const spoof=await stream(base,'/api/live?asset=tsla',{'x-forwarded-for':'198.51.100.7'});
  await spoof.waitEnd();
  assert.equal(relay.stats().clients,1,
    'a direct client cannot choose its cap bucket with a header');
  relay.close(); await a.waitEnd();
});

test('Clever live: no relay or no key leaves REST in charge; key stays server-side',async t=>{
  // No relay wired: api-core's 204, exactly the Netlify behaviour.
  const bare=await boot(t,{});
  const r=await stream(bare.base,'/api/live?asset=tsla');
  assert.equal(r.res.statusCode,204); await r.waitEnd();

  // Relay wired but the host gave no key: 503 before any stream, so the
  // client's EventSource errors unopened and it stays on REST.
  const {base}=await boot(t,{live:createLiveRelay({key:''})});
  const noKey=await stream(base,'/api/live?asset=tsla');
  assert.equal(noKey.res.statusCode,503); await noKey.waitEnd();
  assert.equal(noKey.res.headers['cache-control'],'no-store');

  const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
  assert.match(server,/createLiveRelay\(\{key:process\.env\.COINGECKO_API_KEY\|\|''/,
    'the relay key comes from the host environment only');
  assert.ok(!/console\.(?:log|error|warn)\([^)]*(?:COINGECKO|key)/.test(server),
    'the adapter never logs the key');
  const client=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  assert.ok(!/COINGECKO_API_KEY|stream\.coingecko|x-cg-pro-api-key/.test(client),
    'no key name or upstream in browser code');
});

test('Clever live: lazy boot (no warmer) and a 429 stops the lane for good',async t=>{
  let connects=0; const lines=[];
  const relay=createLiveRelay({key:KEY,heartbeatMs:60,log:s=>lines.push(s),
    fetchImpl:async()=>({ok:true,status:200,json:async()=>({data:[]})}),
    connect:async()=>{ connects++;
      const e=new Error('upgrade HTTP 429'); e.status=429; throw e; }});
  const {base}=await boot(t,{live:relay,env:{CC_REVERSE_PROXY_IPS:'127.0.0.1'}});

  // Boot and the platform health check spend nothing upstream: no
  // warmer, no prefetch, no socket until a browser selects a token.
  // That is what lets a backup instance sit silent beside the main host.
  const health=await stream(base,'/api/health');
  assert.equal(health.res.statusCode,200); await health.waitEnd();
  assert.equal(connects,0,'nothing upstream on boot or health');

  const a=await stream(base,'/api/live?asset=tsla',{'x-forwarded-for':'203.0.113.9'});
  await a.waitFor(': live');
  await sleep(1300); // past the first 1s reconnect backoff
  assert.equal(connects,1,'a 429 is never retried, at any rate');
  assert.equal(relay.stats().halted,true);
  assert.equal(relay.stats().upstream,false);
  assert.equal(lines.length,1);
  assert.match(lines[0],/^TickerOwl live upstream 429 at \d{4}-\d{2}-\d{2}T.*relay stopped/);
  assert.ok(!lines[0].includes(KEY),'the one log line carries no key');

  // New visitors get 503 before any stream (REST stays in charge), and
  // asking again still spends nothing upstream.
  const b=await stream(base,'/api/live?asset=nvda',{'x-forwarded-for':'203.0.113.10'});
  assert.equal(b.res.statusCode,503); await b.waitEnd();
  assert.equal(connects,1);
  relay.close(); await a.waitEnd();
});

test('Clever live: G1+G2 through the adapter, C1 never relayed, allowlist only',async t=>{
  const NOW=1797272400000, mint=ASSETS[0].mint;
  const row=(address,reserve)=>({attributes:{address,base_token_price_usd:'362',
    reserve_in_usd:String(reserve)},
    relationships:{base_token:{data:{id:'solana_'+mint}}}});
  const {relay,emit}=stubRelay({now:()=>NOW,
    fetchImpl:async(url,o)=>{
      assert.equal(o.headers['x-cg-pro-api-key'],KEY,'pool list key in a server header');
      assert.ok(!String(url).includes(KEY),'key never in the pool URL');
      return {ok:true,status:200,
        json:async()=>({data:[row('pool-1',1900000),row('pool-2',48000)]})};}});
  const {base,seen}=await boot(t,{live:relay,env:{CC_REVERSE_PROXY_IPS:'127.0.0.1'}});
  const a=await stream(base,'/api/live?asset=tsla',
    {'accept-encoding':'br, gzip','x-forwarded-for':'203.0.113.9'});
  assert.equal(a.res.headers['content-encoding'],undefined);
  await a.waitFor(': live');
  await sleep(20);
  for(const channel of ['OnchainSimpleTokenPrice','OnchainTrade'])
    emit({type:'confirm_subscription',identifier:JSON.stringify({channel})});
  await sleep(20); // pool discovery (stub) settles
  assert.equal(relay.stats().pools,2,'both eligible pools watched');
  emit({c:'G1',n:'solana',ta:mint,p:364.08,r:1931699,tr:1993740,pa:'pool-1',
    t:NOW/1000,sid:'upstream-session'});
  emit({c:'G2',n:'solana',pa:'pool-2',pu:363.27,t:NOW-3000,tx:'tx-hash',txf:'sender-wallet'});
  emit({c:'G2',n:'solana',pa:'pool-2',pu:1,t:NOW-125*864e5}); // dead trade: history
  // Stray C1: the token's own combined coin price, not the REST RWA
  // aggregate the score uses, so it must never reach a browser.
  emit({c:'C1',i:'tesla-xstock',vs:'usd',p:362.69,t:NOW/1000});
  await a.waitFor('"kind":"pool"'); await sleep(50);
  for(const kind of ['top','pool'])
    assert.match(a.text(),new RegExp('"kind":"'+kind+'"'),kind+' reaches the browser');
  assert.match(a.text(),/"price":363\.27/);
  for(const leak of [KEY,'upstream-session','tx-hash','sender-wallet','"price":1,',
      '"kind":"ref"','362.69'])
    assert.ok(!a.text().includes(leak),'never relayed: '+leak);
  assert.deepEqual(seen,[],'live still never touches api-core');
  relay.close(); await a.waitEnd();
});
