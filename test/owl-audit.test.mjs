import test from 'node:test';
import assert from 'node:assert/strict';
import {matchAskQuery} from '../lib.mjs';
import {createAsk} from '../ask-core.mjs';
// Owl audit 2026-12-15: calendar words are not predictions, plain advice
// asks never reach a model, and a model answer is checked, not trusted.
const assets=[{id:'tsla',token:'TSLAx',symbol:'TSLA',name:'Tesla'}];
const m=q=>matchAskQuery(q,{assets,coins:[]});
test('owl audit: besok/tomorrow calendar vs prediction',()=>{
  assert.notEqual(m('besok bursa buka jam berapa').kind,'prediction');
  assert.equal(m('agenda besok apa').kind,'agenda');
  assert.equal(m('TSLAx besok naik nggak').kind,'prediction');
});
test('owl audit: advice asks are prediction, concepts still help',()=>{
  for(const q of ['should I sell Tesla','is Tesla worth buying','TSLAx bagus dibeli nggak',
      'rekomendasi token saham dong','sinyal beli TSLAx','bakal naik nggak TSLAx'])
    assert.equal(m(q).kind,'prediction',q);
  assert.equal(m('cara beli saham').topic,'buystock');
  assert.equal(m('ETFとは').topic,'def-etf');
  assert.equal(m('broker').kind,'help');
  assert.equal(m('cuaca hari ini gimana').kind,'unknown');
});
const ctx=async()=>({generatedAt:'2026-12-15T01:00:00Z',selected:{token:'TSLAx',mainPoolPrice:364.08,liquidityUsd:1234567},assets:[]});
const mock=async answer=>{
  const ask=createAsk({accountId:'acct1234',token:'t',contextProvider:ctx,
    fetchImpl:async()=>({ok:true,json:async()=>({success:true,result:{response:answer}})})});
  return ask(JSON.stringify({question:'TSLAx gimana',language:'id',assetId:'tsla'}),{ip:'x'});};
test('owl audit: model output checked against server data',async()=>{
  assert.equal((await mock('TSLAx akan naik ke 500 besok, beli sekarang.')).statusCode,503);
  assert.equal((await mock('Harga pembandingnya 999,99 sejak 2019.')).statusCode,503);
  const ok=await mock('Pool utama 364,08 dolar, uang di pool sekitar 1,2 juta, skor dari 7 cek.');
  assert.equal(ok.statusCode,200);
  assert.equal(JSON.parse(ok.body).generatedAt,'2026-12-15T01:00:00Z');
});
