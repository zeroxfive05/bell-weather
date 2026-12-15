import test from 'node:test'; import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createApi} from '../api-core.mjs';
import {createLiveRelay} from '../live-relay.mjs';
import {ASSETS} from '../lib.mjs';
// Security audit 2026-12-15 quota bounds: wallet pages, persistent
// degraded snapshot, SSE churn. Stubs only, no network, no result cache.
const json=(data,status=200)=>({ok:status<300,status,headers:{get:()=>null},json:async()=>data});
const walletFetch=(totals,state={calls:0,running:0,max:0},delay=0)=>async url=>{
  const u=new URL(url), address=u.pathname.split('/').at(-2), page=+u.searchParams.get('page');
  state.calls++; state.running++; state.max=Math.max(state.max,state.running);
  if(delay)await new Promise(r=>setTimeout(r,delay));
  state.running--;
  const total=totals[address]??0, n=Math.max(0,Math.min(100,total-(page-1)*100));
  return json({data:{attributes:{total_holdings:total,balances:Array.from({length:n},
    (_,i)=>({network:'solana',address:`row-${address}-${page}-${i}`}))}}});
};
const wallet=(api,address,ip)=>api.handle('/api/wallet',new URLSearchParams({address}),{ip});

test('wallet: charged by pages per IP and instance, honest 429, never cached',async()=>{
  const [a,b,c]=[ASSETS[0].mint,ASSETS[1].mint,ASSETS[2].mint];
  const st={calls:0,running:0,max:0};
  const api=createApi({key:'dummy',fetchImpl:walletFetch({[a]:500,[b]:100,[c]:100},st),
    rateLimits:{walletPages:5,walletPagesGlobal:100}});
  assert.equal((await wallet(api,a,'1.1.1.1')).statusCode,200,'a 5-page wallet reads complete');
  const over=await wallet(api,b,'1.1.1.1');
  assert.equal(over.statusCode,429,'next wallet that minute is over the page budget');
  assert.ok(+over.headers['retry-after']>0);
  assert.equal(st.calls,5,'a refused wallet spends no upstream at all');
  assert.equal((await wallet(api,c,'2.2.2.2')).statusCode,200,'another visitor still served');

  const st2={calls:0,running:0,max:0};
  const shared=createApi({key:'dummy',fetchImpl:walletFetch({[a]:500,[b]:100},st2),
    rateLimits:{walletPages:1000,walletPagesGlobal:5}});
  assert.equal((await wallet(shared,a,'1.1.1.1')).statusCode,200);
  assert.equal((await wallet(shared,b,'2.2.2.2')).statusCode,429,'instance page bound holds across IPs');

  const st3={calls:0,running:0,max:0};
  const fresh=createApi({key:'dummy',fetchImpl:walletFetch({[a]:3},st3)});
  await wallet(fresh,a,'1.1.1.1'); await wallet(fresh,a,'1.1.1.1');
  assert.equal(st3.calls,2,'no wallet result cache: a recheck reads upstream again');
});

test('wallet: two jobs, four pages each, core lane never monopolised',async()=>{
  const mints=ASSETS.slice(0,3).map(x=>x.mint), st={calls:0,running:0,max:0};
  const api=createApi({key:'dummy',
    fetchImpl:walletFetch(Object.fromEntries(mints.map(m=>[m,2000])),st,8),
    rateLimits:{walletPages:1000,walletPagesGlobal:1000}});
  const r=await Promise.all(mints.map((m,i)=>wallet(api,m,`10.0.0.${i}`)));
  assert.deepEqual(r.map(x=>x.statusCode),[200,200,200],'queued wallet still completes');
  assert.ok(st.max<=8,`wallet upstream concurrency ${st.max} of the 12-slot lane`);
  assert.equal(st.calls,60);
});

test('degraded snapshot backs off 4/8/16s, check stays uncached',async()=>{
  let pools=0;
  const fetchImpl=async url=>{const u=new URL(url);
    if(u.pathname.endsWith('/rwas/markets'))return json({},500);
    if(u.pathname.endsWith('/pools')){pools++; const mint=u.pathname.split('/').at(-2);
      return json({data:[{attributes:{address:'p1',name:'M / USDC',base_token_price_usd:'100',
        reserve_in_usd:'1000000',volume_usd:{h24:'1'},price_change_percentage:{h24:'1'}},
        relationships:{base_token:{data:{id:'solana_'+mint}},dex:{data:{id:'d'}}}}],
        included:[{id:'d',attributes:{name:'DEX'}}]})}
    return json({})};
  const api=createApi({key:'dummy',fetchImpl,publicPaceMs:0});
  const real=Date.now; let t=real(); Date.now=()=>t;
  try{
    const d=JSON.parse((await api.handle('/api/assets')).body);
    assert.deepEqual(d.degraded,['references']); assert.equal(pools,20);
    t+=5000; await api.handle('/api/assets');
    assert.equal(pools,40,'first degraded retry still at 4s, cold fill unharmed');
    t+=5000; await api.handle('/api/assets');
    assert.equal(pools,40,'second consecutive degraded copy holds 8s, not 4s');
    t+=4000; await api.handle('/api/assets'); assert.equal(pools,60);
    t+=10000; await api.handle('/api/assets');
    assert.equal(pools,60,'third holds 16s: persistent degraded is not 300 calls/min');
  } finally { Date.now=real }
  const src=readFileSync(new URL('../api-core.mjs',import.meta.url),'utf8');
  assert.match(src,/degradedMs=Math\.min\(30000/,'backoff capped at half the healthy copy');
  assert.ok(!/checkCache/.test(src),'selected-token decision got no cache');
});

const relayOpts={key:'dummy',fetchImpl:async()=>json({data:[]}),
  connect:async()=>({send:()=>{},close:()=>{}})};
test('SSE churn: open rate per IP and instance, token cap, REST past it',()=>{
  const r=createLiveRelay({...relayOpts,maxOpensPerMinute:3});
  for(let i=0;i<3;i++){const off=r.subscribe('tsla','1.1.1.1',()=>{}); assert.ok(off); off()}
  assert.equal(r.subscribe('tsla','1.1.1.1',()=>{}),null,'open-close churn is bounded');
  assert.ok(r.subscribe('tsla','2.2.2.2',()=>{}),'another visitor unaffected'); r.close();
  const g=createLiveRelay({...relayOpts,maxOpensGlobalPerMinute:2});
  g.subscribe('tsla','1.1.1.1',()=>{})(); g.subscribe('nvda','2.2.2.2',()=>{})();
  assert.equal(g.subscribe('aapl','3.3.3.3',()=>{}),null,'distributed churn bounded too'); g.close();
  const t=createLiveRelay({...relayOpts,maxTokens:2});
  assert.ok(t.subscribe('tsla','1.1.1.1',()=>{})); assert.ok(t.subscribe('nvda','2.2.2.2',()=>{}));
  assert.equal(t.subscribe('aapl','3.3.3.3',()=>{}),null,'third token stays on REST');
  assert.ok(t.subscribe('tsla','3.3.3.3',()=>{}),'a watched token still admits viewers'); t.close();
});

test('SSE cap answers 429 before any stream; cross-site refused',()=>{
  const r=createLiveRelay({...relayOpts,maxPerIp:1});
  const call=(headers={})=>{let head=null,body='';
    const req={method:'GET',headers,socket:{remoteAddress:'1.1.1.1'},on:()=>{}};
    const res={socket:{setNoDelay:()=>{}},writeHead:(s,h)=>{head={s,h}},
      write:c=>{body+=c},end:c=>{body+=c||''}};
    assert.equal(r.handle(req,res,new URL('http://x/api/live?asset=tsla'),{ip:'1.1.1.1'}),true);
    return {head,body}};
  assert.equal(call().head.s,200);
  const capped=call();
  assert.equal(capped.head.s,429,'never a 200 that closes at once');
  assert.equal(capped.head.h['retry-after'],'30');
  assert.ok(!capped.body.includes(': live'));
  assert.equal(call({'sec-fetch-site':'cross-site'}).head.s,400,
    'another site cannot hold our streams open');
  r.close();
});

test('client: backoff resets on data or a stable stream, bounded misses',()=>{
  const s=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  assert.ok(!/es\.onopen=\(\)=>\{st\.opened=true;st\.attempt=0\}/.test(s),
    'open alone never resets the backoff');
  assert.match(s,/st\.attempt=0; \/\/ real data/);
  assert.match(s,/Date\.now\(\)-st\.openedAt>30000/,'stable recycle reconnects fast');
  assert.match(s,/\+\+st\.misses>=4/,'unopened tries are bounded, then REST');
  assert.match(s,/jitter\(30000\)/,'cap or missing route waits 30s, not 2s');
});
