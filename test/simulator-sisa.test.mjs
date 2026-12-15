import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const block=app.match(/const SIM_SISA=(\{[\s\S]*?\});\nfor\(const \[l,v\] of Object\.entries\(SIM_SISA\)\)/);
assert.ok(block,'SIM_SISA overlay present');
const S=Function('return '+block[1])();
const LANGS=['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th'];

test('spot token count is qualified in all 12 languages',()=>{
 assert.deepEqual(Object.keys(S).sort(),[...LANGS].sort());
 for(const l of LANGS){
  const v=S[l];
  for(const k of ['youGet','approxTokens','simFxNote'])
   assert.ok(typeof v[k]==='string'&&v[k].length>3,`${l}.${k}`);
  assert.ok(v.approxTokens.includes('{n}'),l);
  assert.ok(v.simFxNote.includes('{cur}')&&v.simFxNote.includes('{time}')&&v.simFxNote.includes('USD'),l);
  assert.ok(!/combined token price/i.test(Object.values(v).join(' ')),l);}
 // The arithmetic stays the honest spot division, not an invented quote.
 assert.ok(app.includes('const n=amount/s.main.price;'));
 assert.match(S.en.approxTokens,/before price impact and swap fees/);
 assert.match(S.id.approxTokens,/sebelum dampak harga dan biaya swap/);
});

test('simulator overlay runs last and does not duplicate comparison wording',()=>{
 assert.ok(app.indexOf('const SIM_SISA=')>app.indexOf('const V2_COPY='));
 assert.ok(app.indexOf('const SIM_SISA=')<app.indexOf('text();load();'));
 // One wording source: the all-issuer RWA block (locked in
 // simulator-verdict-audit.test.mjs), not a second copy here.
 for(const v of Object.values(S)) assert.deepEqual(Object.keys(v).sort(),['approxTokens','simFxNote','youGet']);
 assert.ok(app.indexOf('const SIM_SISA=')<app.indexOf('// Comparison wording 2026-12-15'));
});

test('simulator FX clock only for a non-USD rate with a real time',()=>{
 const h=app.match(/const simFxHTML=t=>\{[\s\S]*?\};\n/);
 assert.ok(h,'helper present');
 assert.ok(h[0].includes("c!=='USD'"));
 assert.ok(h[0].includes('Number.isFinite(d.getTime())'));
 assert.ok(h[0].includes('data?.fx?.fetchedAt'));
 assert.ok(app.includes('${simFxHTML(t)}'),'rendered in the simulator');
 // Behavioural check of the extracted helper with stubbed globals.
 const run=(currency,fx)=>Function('cur','data','esc','fill','LOCALES','lang',
  h[0]+';return simFxHTML({simFxNote:"{cur} {time}"})')(
  ()=>currency,{fx},v=>String(v),
  (s,o)=>Object.entries(o).reduce((a,[k,v])=>a.replaceAll('{'+k+'}',v),s),
  {en:'en-US'},'en');
 assert.equal(run('USD',{fetchedAt:'2026-12-15T02:00:00Z'}),'');
 assert.equal(run('IDR',null),'');
 assert.equal(run('IDR',{fetchedAt:'bukan-tanggal'}),'');
 assert.match(run('IDR',{fetchedAt:'2026-12-15T02:00:00Z'}),/id="simFxNote">IDR /);
});
