import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizePools} from '../lib.mjs';

// Data audit 2026-12-15 (catalog verify 2026-12-13 evidence): dust pools
// inside the top 8 printed INTC spread 242% / PTN 232%, and a thin token scored
// 2/2 price points against its own liquidity-weighted pools.
test('dust pool cannot set spread or lowest price',()=>{
 const s=summarizePools([
  {price:100,reserve:101321,volume24h:0,address:'main'},
  {price:101,reserve:50000,volume24h:0,address:'second'},
  {price:340,reserve:1200,volume24h:0,address:'dust'},
  {price:20,reserve:1100,volume24h:0,address:'dust2'}],100,{open:true});
 assert.ok(s.spreadPct<2,`spread ${s.spreadPct}`);
 assert.equal(s.bestPool.address,'main');
 assert.equal(s.worstPool.address,'second');
 assert.equal(s.pools.length,4); // shown list unchanged
});
test('genuinely thin asset keeps its real neighbours',()=>{
 const s=summarizePools([{price:42.31,reserve:3078,volume24h:0},
  {price:54.06,reserve:2740,volume24h:0},{price:39.76,reserve:1410,volume24h:13}],39.59,{open:false});
 assert.equal(s.bestPool.price,39.76); assert.equal(s.worstPool.price,54.06);
 assert.equal(s.points,0); assert.equal(s.verdict,'wait');
});
test('no outside reference earns no price points or after-hours premium',()=>{
 const pools=[{price:100,reserve:1000000,volume24h:0},{price:100.2,reserve:500000,volume24h:0}];
 const none=summarizePools(pools,null,{open:false});
 assert.equal(none.referenceKind,'solana_liquidity_weighted');
 assert.equal(none.checks.filter(c=>c.id.startsWith('price')&&c.pass).length,0);
 assert.equal(none.afterHours,null);
 assert.equal(none.checks.filter(c=>c.pass).length,none.points);
 const withRef=summarizePools(pools,100,{open:false});
 assert.equal(withRef.points,none.points+2);
});
