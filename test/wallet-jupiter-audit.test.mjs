import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createApi} from '../api-core.mjs';
import {ASSETS} from '../lib.mjs';

const js=await readFile(new URL('../public/app.js',import.meta.url),'utf8');
const mintFromInput=new Function(js.slice(js.indexOf('function validMint32'),js.indexOf('async function resolveMint'))+';return mintFromInput')();
const USDC='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const TSLA=ASSETS[0].mint, AAPL=ASSETS[1].mint;
const res=(body,status=200)=>({ok:status<300,status,headers:{get:()=>null},json:async()=>body});
const wallet=(fetchImpl,address=ASSETS[2].mint)=>
  createApi({key:'dummy',fetchImpl}).handle('/api/wallet',new URLSearchParams({address}));
const page=(total,balances)=>({data:{attributes:{total_holdings:total,balances}}});
const row=(address=TSLA)=>({network:'solana',address,decimals:8,balance:'2.5',balance_raw:'250000000'});

test('pasted links pick the token, never the first address in the URL',()=>{
  // The exact Jupiter link TickerOwl itself renders: sell=USDC comes first.
  assert.equal(mintFromInput(`https://jup.ag/swap?sell=${USDC}&buy=${TSLA}`).mint,TSLA);
  assert.equal(mintFromInput(`https://jup.ag/swap?inputMint=${USDC}&outputMint=${AAPL}`).mint,AAPL);
  assert.equal(mintFromInput(`https://solscan.io/token/${TSLA}?wallet=${AAPL}`).mint,TSLA);
  assert.equal(mintFromInput(`https://www.geckoterminal.com/solana/tokens/${TSLA}`).mint,TSLA);
  assert.equal(mintFromInput(`https://explorer.solana.com/address/${TSLA}`).mint,TSLA);
  assert.deepEqual(mintFromInput(`https://www.geckoterminal.com/solana/pools/${TSLA}`),{bad:true,pool:true});
  assert.equal(mintFromInput('https://x.com/someone/status/123').bad,true);
  // Two unnamed addresses: refuse instead of guessing one.
  assert.equal(mintFromInput(`https://example.com/?a=${TSLA}&b=${AAPL}`).bad,true);
  assert.equal(mintFromInput(TSLA).mint,TSLA);
  assert.equal(mintFromInput(TSLA+'x').bad,true);
});

test('wallet: malformed or short upstream pages are never a complete wallet',async()=>{
  assert.equal((await wallet(async()=>res({}))).statusCode,502,'no balances array');
  assert.equal((await wallet(async()=>res({data:{attributes:{balances:[]}}}))).statusCode,502,'no total');
  let n=0;
  const short=async()=>res(page(102,++n===1?Array.from({length:100},(_,i)=>row('Spam'+i)):[]));
  assert.equal((await wallet(short)).statusCode,502,'102 claimed, 100 received');
  const filled=await wallet(async()=>res(page(1,[row()])));
  assert.equal(filled.statusCode,200); assert.deepEqual(JSON.parse(filled.body).holdings,{tsla:2.5});
  const empty=await wallet(async()=>res(page(0,[])));
  assert.deepEqual(JSON.parse(empty.body).holdings,{});
});

test('wallet 429 stays 429 and the cooldown stops the next upstream call',async()=>{
  let calls=0;
  const api=createApi({key:'dummy',fetchImpl:async()=>{calls++;return res({},429)}});
  const q=()=>api.handle('/api/wallet',new URLSearchParams({address:ASSETS[2].mint}));
  assert.equal((await q()).statusCode,429);
  assert.equal((await q()).statusCode,429);
  assert.equal(calls,1,'no retry into a rate limit');
});

test('Jupiter quote: 429 is not flattened to 502, wrong mint/amount refused',async()=>{
  const quote=fetchImpl=>createApi({key:'dummy',fetchImpl})
    .handle('/api/quote',new URLSearchParams({asset:'tsla',amount:'100'}));
  assert.equal((await quote(async()=>res({},429))).statusCode,429,'Jupiter 429');
  assert.equal((await quote(async url=>new URL(url).hostname==='lite-api.jup.ag'
    ?res({outAmount:'28438169',priceImpactPct:'0.001',routePlan:[{}]}):res({},429))).statusCode,429,
    'CoinGecko decimals 429');
  assert.equal((await quote(async url=>new URL(url).hostname==='lite-api.jup.ag'
    ?res({inputMint:USDC,outputMint:AAPL,inAmount:'100000000',outAmount:'28438169',routePlan:[{}]})
    :res({data:{attributes:{decimals:8}}}))).statusCode,502,'quote for another mint');
  assert.equal((await quote(async url=>new URL(url).hostname==='lite-api.jup.ag'
    ?res({inputMint:USDC,outputMint:TSLA,inAmount:'999',outAmount:'28438169',routePlan:[{}]})
    :res({data:{attributes:{decimals:8}}}))).statusCode,502,'quote for another amount');
  assert.equal((await quote(async url=>new URL(url).hostname==='lite-api.jup.ag'
    ?res({outAmount:'1.5',routePlan:[{}]}):res({data:{attributes:{decimals:8}}}))).statusCode,502,
    'outAmount must be integer base units');
  const ok=await quote(async url=>new URL(url).hostname==='lite-api.jup.ag'
    ?res({inputMint:USDC,outputMint:TSLA,inAmount:'100000000',outAmount:'28438169',priceImpactPct:'0.001',routePlan:[{}]})
    :res({data:{attributes:{decimals:8}}}));
  assert.equal(ok.statusCode,200); assert.equal(JSON.parse(ok.body).tokens,0.28438169);
});

test('client race/stale guards: quote, mint link, wallet results',()=>{
  assert.match(js,/quoteClient\.set\(qk,\{line,at:Date\.now\(\)\}\);if\(selected===a\.id\)renderExtras\(a\)/,
    'a late Jupiter quote never repaints another asset');
  assert.match(js,/const seq=\+\+mintSeq/,'only the newest pasted address may navigate');
  assert.match(js,/if\(seq!==mintSeq\|\|!stillCurrent\(\)\)return 'stale'/,
    'QA-H B109: a name typed over a pending mint also cancels it, not only a second mint');
  assert.ok(!/st!=='found'&&input\.value===raw/.test(js),'stale mint result shows no error');
  assert.match(js,/walletState='loading';walletHoldings=null/,
    'previous wallet donut is gone while the next address loads');
  assert.match(js,/walletFor/,'results are tied to the address that was checked');
  assert.match(js,/Date\.now\(\)-qHit\.at<60000/,'client quote expires, never replayed stale');
});
