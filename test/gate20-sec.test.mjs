import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createApi,createWebHandler} from '../api-core.mjs';
import {ASSETS} from '../lib.mjs';

test('GATE20 legacy coin/FX/search routes are 404 by default, without upstream',async()=>{
  let calls=0;
  const api=createApi({fetchImpl:async()=>{calls++;throw new Error('must not fetch')}});
  for(const path of ['/api/search','/api/coin','/api/fx']){
    const r=await api.handle(path,new URLSearchParams(),{ip:'203.0.113.1'});
    assert.equal(r.statusCode,404,path);
    assert.equal(r.headers['x-content-type-options'],'nosniff');
    assert.equal(r.headers['content-security-policy'],"default-src 'none'");
  }
  assert.equal(calls,0);
});

test('GATE20 warm-instance limiter is per client and sends Retry-After',async()=>{
  const api=createApi({rateLimits:{wallet:2},rateNow:()=>1000,
    fetchImpl:async()=>{throw new Error('invalid address must not fetch')}});
  const q=()=>new URLSearchParams({address:'bad'});
  assert.equal((await api.handle('/api/wallet',q(),{ip:'a'})).statusCode,400);
  assert.equal((await api.handle('/api/wallet',q(),{ip:'a'})).statusCode,400);
  const limited=await api.handle('/api/wallet',q(),{ip:'a'});
  assert.equal(limited.statusCode,429);
  assert.equal(limited.headers['retry-after'],'60');
  assert.equal((await api.handle('/api/wallet',q(),{ip:'b'})).statusCode,400);
  // The Netlify adapter must supply its own client ip for GET too.
  const handler=createWebHandler(api);
  const r=await handler(new Request('https://example.test/api/wallet?address=bad'),{ip:'a'});
  assert.equal(r.status,429);
});

test('GATE20 quote amount cannot mint unbounded decimal cache keys',async()=>{
  let calls=0;
  const api=createApi({fetchImpl:async()=>{calls++;throw new Error('must not fetch')}});
  const r=await api.handle('/api/quote',new URLSearchParams({asset:'tsla',amount:'100.001'}),{ip:'a'});
  assert.equal(r.statusCode,400);
  assert.equal(calls,0);
});

test('GATE20 upstream queue rejects fast at its cap instead of growing',async()=>{
  let release,started;
  const gate=new Promise(r=>release=r),began=new Promise(r=>started=r);
  const api=createApi({key:'dummy-unit-test',upstreamConcurrency:1,upstreamQueueLimit:0,
    fetchImpl:async()=>{started();await gate;
      return {ok:true,status:200,headers:{get:()=>null},
        json:async()=>({data:{attributes:{total_holdings:0,balances:[]}}})}}});
  const first=api.handle('/api/wallet',new URLSearchParams({address:ASSETS[0].mint}),{ip:'a'});
  await began;
  const second=await api.handle('/api/wallet',new URLSearchParams({address:ASSETS[1].mint}),{ip:'b'});
  assert.equal(second.statusCode,429);
  release();
  assert.equal((await first).statusCode,200);
});

test('GATE20 client states: activity visible, mint failure honest, focus kept',async()=>{
  const js=await readFile(new URL('../public/app.js',import.meta.url),'utf8');
  const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
  assert.match(js,/data-activity-retry/);
  assert.doesNotMatch(js,/box\.innerHTML='';return;\n \}\n const ih=/);
  assert.match(js,/status:'unavailable'/);
  assert.match(js,/status:'no-summary'/);
  assert.match(js,/status:core\?'no-summary':'unknown'/);
  assert.match(js,/load\(true\)\},120000/);
  assert.match(js,/auto&&data&&userBusy\(\)/);
  assert.match(js,/captureFocus\(\)/);
  assert.match(js,/compositionstart/);
  assert.doesNotMatch(js,/class="sort-head[^`]*aria-sort=/);
  assert.doesNotMatch(html,/id="(glance|breadth|assets)"[^>]*aria-live/);
});
