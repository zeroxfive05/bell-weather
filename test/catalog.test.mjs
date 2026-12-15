import test from 'node:test';
import assert from 'node:assert/strict';
import {createApi} from '../api-core.mjs';
import {CATALOG,catalogPage} from '../catalog.mjs';
import {ASSETS} from '../lib.mjs';

const json=data=>({ok:true,status:200,headers:{get:()=>null},json:async()=>data});
const pool=(mint,price='100',reserve='1000000')=>({data:[{attributes:{
  address:'mock-pool',name:'MOCK / USDC',base_token_price_usd:price,
  reserve_in_usd:reserve,volume_usd:{h24:'1000'},price_change_percentage:{h24:'1'},
  transactions:{h24:{buys:1,sells:1}},pool_created_at:'2026-01-01T00:00:00Z'},
  relationships:{base_token:{data:{id:`solana_${mint}`}},dex:{data:{id:'d'}}}}],
  included:[{id:'d',attributes:{name:'Mock DEX'}}]});

test('catalog is audit-only, disjoint from the core, and paginated',()=>{
  assert.equal(CATALOG.length,70);
  assert.equal(CATALOG.filter(a=>a.auditTier==='passed').length,43);
  assert.equal(CATALOG.filter(a=>a.auditTier==='thin').length,27);
  assert.ok(CATALOG.every(a=>!ASSETS.some(c=>c.symbol===a.symbol||c.mint===a.mint)));
  assert.ok(CATALOG.every(a=>/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a.mint)&&a.issuer));
  assert.equal(new Set(CATALOG.map(a=>a.mint)).size,70);
  const p=catalogPage({perPage:999});
  assert.equal(p.perPage,12); assert.equal(p.assets.length,12); assert.equal(p.total,70);
  assert.equal(catalogPage({q:'netflix'}).assets[0].symbol,'NFLX');
  assert.ok(catalogPage({type:'etf'}).assets.every(a=>a.type==='etf'));
  assert.equal(catalogPage({page:999}).page,catalogPage({}).pages);
  // Gate 16: an exact id/mint is that one token (q=ba matched 73 fuzzy
  // rows and Boeing was not on page 1, so saved tokens could not return).
  assert.deepEqual(catalogPage({q:'ba'}).assets.map(a=>a.id),['ba']);
  assert.deepEqual(catalogPage({q:'MU'}).assets.map(a=>a.id),['mu']);
  const mu=CATALOG.find(a=>a.id==='mu');
  assert.deepEqual(catalogPage({q:mu.mint}).assets.map(a=>a.id),['mu']);
  assert.equal(catalogPage({q:mu.mint.toLowerCase()}).total,0); // mint case-sensitive
  assert.ok(CATALOG.every(a=>catalogPage({q:a.id}).assets[0]?.id===a.id));
  // Owner rule: a token with no logo source is not listed. The three
  // audit rows without CoinGecko artwork are gone from catalog/search.
  for(const id of ['bros','pusa','tko','sndk','rklb','nbis','ionq','intc','arm','wen','dfdv','vida','fwdi']){
    assert.ok(!CATALOG.some(a=>a.id===id),id+' removed');
    assert.equal(catalogPage({q:id}).total,0,id+' not searchable');
  }
  assert.equal(ASSETS.length+CATALOG.length,90,'20 core + 70 catalog');
});

test('metadata catalog makes zero upstream calls; live needs Analyst mode',async()=>{
  const api=createApi({fetchImpl:async()=>{throw new Error('must not fetch')}});
  const r=await api.handle('/api/catalog',new URLSearchParams('q=nflx'));
  assert.equal(r.statusCode,200);
  const body=JSON.parse(r.body);
  assert.equal(body.live,false); assert.equal(body.assets[0].summary,null);
  assert.equal(body.assets[0].verified,false);
  assert.equal((await api.handle('/api/catalog',new URLSearchParams('live=1'))).statusCode,503);
});

test('live catalog checks only the page, caches it, and gates verdicts',async()=>{
  const calls=[];
  const nflx=CATALOG.find(a=>a.symbol==='NFLX'), snap=CATALOG.find(a=>a.symbol==='SNAP');
  const fetchImpl=async url=>{
    calls.push(String(url)); const u=new URL(url);
    if(u.pathname.endsWith('/rwas/markets')){
      const symbols=u.searchParams.get('symbols').split(',');
      return json(symbols.map(s=>({id:s,symbol:s,image:'',
        tokenized_market_data:{current_price:s==='snap'?100:100,last_updated:'2026-12-12T00:00:00Z'}})));
    }
    const mint=u.pathname.split('/').at(-2);
    if(mint===snap.mint) return json(pool(mint,'200','20000')); // 100% off reference
    return json(pool(mint));
  };
  const api=createApi({key:'dummy-unit-test',fetchImpl});
  const one=JSON.parse((await api.handle('/api/catalog',new URLSearchParams('live=1&q=nflx'))).body);
  assert.equal(one.assets[0].verified,true);
  assert.ok(one.assets[0].summary.verdict);
  assert.equal(one.assets[0].summary.referenceKind,'coingecko_rwa_aggregate');
  assert.equal(calls.length,2); // one batched reference + one pool, never the catalog
  await api.handle('/api/catalog',new URLSearchParams('live=1&q=nflx'));
  assert.equal(calls.length,2); // cached
  const bad=JSON.parse((await api.handle('/api/catalog',new URLSearchParams('live=1&q=snap'))).body);
  assert.equal(bad.assets[0].summary,null);
  assert.equal(bad.assets[0].verified,false);
  assert.equal(bad.assets[0].thin,true);
  assert.equal(bad.assets[0].unavailableReason,'price_incoherent_with_coingecko_rwa_reference');
  assert.ok(nflx.mint&&snap.mint);
});

test('live catalog with no eligible pool has no verdict',async()=>{
  const api=createApi({key:'dummy-unit-test',fetchImpl:async url=>
    new URL(url).pathname.endsWith('/rwas/markets')?json([]):json({data:[],included:[]})});
  const body=JSON.parse((await api.handle('/api/catalog',new URLSearchParams('live=1&q=ko'))).body);
  assert.ok(body.assets.length>=1);
  assert.ok(body.assets.every(a=>a.summary===null&&a.verified===false));
});
