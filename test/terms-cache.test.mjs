import test from 'node:test';
import assert from 'node:assert/strict';
import {createApi} from '../api-core.mjs';

// CoinGecko API Terms 6.1: cached Data should refresh at least every 24h.
const json=d=>({ok:true,status:200,headers:{get:()=>null},json:async()=>d});
const fail=()=>({ok:false,status:502,headers:{get:()=>null},json:async()=>({})});
async function at(base,ms,fn){const real=Date.now;Date.now=()=>base+ms;
  try{return await fn()}finally{Date.now=real}}
const H=3600000;

test('image proxy: one-day remaining life, no SWR, refetch at 24h',async()=>{
  let calls=0; const base=Date.now();
  const api=createApi({key:'dummy',fetchImpl:async()=>{calls++;
    return {ok:true,status:200,headers:{get:h=>h==='content-type'?'image/png':null},
      arrayBuffer:async()=>new Uint8Array([137,80,78,71]).buffer}}});
  const q=new URLSearchParams({u:'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1'});
  const r=await at(base,0,()=>api.handle('/api/img',q));
  assert.equal(r.headers['cache-control'],'public, max-age=86400, s-maxage=86400');
  assert.equal(r.headers['netlify-cdn-cache-control'],'public, durable, s-maxage=86400');
  assert.ok(!JSON.stringify(r.headers).includes('stale-while-revalidate'));
  const mid=await at(base,12*H,()=>api.handle('/api/img',q));
  assert.equal(calls,1);
  assert.match(mid.headers['cache-control'],/max-age=43200/,'warm+browser copy together stay within a day');
  await at(base,24*H,()=>api.handle('/api/img',q));
  assert.equal(calls,2,'a day-old warm image is refetched, never served');
});

test('labelled stale copy stops at 24h (news)',async()=>{
  let down=false; const base=Date.now();
  const api=createApi({key:'dummy',fetchImpl:async()=>down?fail()
    :json([{title:'Solana story',url:'https://example.com/a',posted_at:'2026-12-12T08:00:00Z',source_name:'Mock',related_coin_ids:[]}])});
  assert.equal((await at(base,0,()=>api.handle('/api/news',new URLSearchParams({lang:'en'})))).statusCode,200);
  down=true;
  const stale=await at(base,23*H,()=>api.handle('/api/news',new URLSearchParams({lang:'en'})));
  assert.equal(stale.statusCode,200); assert.equal(JSON.parse(stale.body).stale,true);
  const gone=await at(base,24*H,()=>api.handle('/api/news',new URLSearchParams({lang:'en'})));
  assert.equal(gone.statusCode,502,'past a day the honest error replaces the stale copy');
});
