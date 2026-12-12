import test from 'node:test';
import assert from 'node:assert/strict';
import {createApi,createWebHandler} from '../api-core.mjs';
import netlifyFunction,{config} from '../netlify/functions/api.mjs';

function jsonResponse(data){
  return {ok:true,status:200,headers:{get:()=>null},json:async()=>data};
}
function poolPayload(mint){
  return {
    data:[{
      attributes:{
        address:'mock-pool',name:'MOCK / USDC',base_token_price_usd:'100',
        reserve_in_usd:'1000000',volume_usd:{h24:'12345'},
        price_change_percentage:{h24:'1.5'},transactions:{h24:{buys:3,sells:2}},
        pool_created_at:'2026-01-01T00:00:00Z'
      },
      relationships:{
        base_token:{data:{id:`solana_${mint}`}},
        dex:{data:{id:'mock-dex'}}
      }
    }],
    included:[{id:'mock-dex',attributes:{name:'Mock DEX'}}]
  };
}

test('Netlify function serves health and mocked public assets without a key',async()=>{
  const calls=[];
  const fetchImpl=async(url,options)=>{
    calls.push({url:String(url),headers:options.headers});
    const mint=new URL(url).pathname.split('/').at(-2);
    return jsonResponse(poolPayload(mint));
  };
  const handler=createWebHandler(createApi({fetchImpl,publicPaceMs:0}));

  const health=await handler(new Request('https://example.test/api/health'));
  assert.equal(health.status,200);
  assert.deepEqual(JSON.parse(await health.clone().text()),{ok:true,mode:'public'});

  const assets=await handler(new Request('https://example.test/api/assets'));
  assert.equal(assets.status,200);
  const data=JSON.parse(await assets.clone().text());
  assert.equal(data.mode,'public_geckoterminal');
  assert.equal(data.assets.length,8);
  assert.ok(data.assets.every(a=>a.summary?.main?.price===100&&a.error===null));
  assert.equal(calls.length,8);
  assert.ok(calls.every(c=>c.url.startsWith('https://api.geckoterminal.com/')));
  assert.ok(calls.every(c=>!('x-cg-pro-api-key' in c.headers)));

  // The warm function instance reuses the same two-minute API cache.
  await handler(new Request('https://example.test/api/assets'));
  assert.equal(calls.length,8);
});

test('Netlify function rejects other methods and unknown API routes',async()=>{
  const handler=createWebHandler(createApi({fetchImpl:async()=>{throw new Error('must not fetch')}}));
  assert.equal((await handler(new Request('https://example.test/api/assets',{method:'POST'}))).status,405);
  assert.equal((await handler(new Request('https://example.test/api/nope'))).status,404);
});

test('a server-side key goes only in upstream headers, never the response',async()=>{
  const dummy='dummy-value-for-this-unit-test';
  const seen=[];
  const fetchImpl=async(url,options)=>{
    seen.push(options.headers['x-cg-pro-api-key']);
    const u=new URL(url);
    if(u.pathname.endsWith('/rwas/markets')) return jsonResponse([]);
    return jsonResponse(poolPayload(u.pathname.split('/').at(-2)));
  };
  const handler=createWebHandler(createApi({key:dummy,fetchImpl,publicPaceMs:0}));
  const health=await handler(new Request('https://example.test/api/health'));
  const assets=await handler(new Request('https://example.test/api/assets'));
  assert.deepEqual(JSON.parse(await health.clone().text()),{ok:true,mode:'analyst'});
  assert.equal(JSON.parse(await assets.clone().text()).assets.length,8);
  assert.ok(seen.length>0&&seen.every(v=>v===dummy));
  assert.ok(!(await health.text()).includes(dummy)&&!(await assets.text()).includes(dummy));
});

test('deployed Netlify entrypoint is a GET-only /api/* function',()=>{
  assert.equal(typeof netlifyFunction,'function');
  assert.deepEqual(config,{path:'/api/*',method:['GET']});
});
