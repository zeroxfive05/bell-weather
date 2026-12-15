import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const app=read('public/app.js'), html=read('public/index.html');
const ask=read('ask-core.mjs'), api=read('api-core.mjs');
const block=app.match(/const FINAL_TXT=(\{[\s\S]*?\});\nfor\(const \[l,v\] of Object\.entries\(FINAL_TXT\)\)/);
assert.ok(block,'FINAL_TXT overlay present');
const F=Function('return '+block[1])();
const LANGS=['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th'];

test('batch akhir: footer theme button gone, header and phone menu kept',()=>{
 assert.ok(!app.includes('id="themeSystem"')&&!app.includes("$('#themeSystem')")&&!app.includes("'#themeSystem'"));
 assert.match(app,/\['system',THEME_ICON\.system,t\.themeSystem\]/);
 assert.match(app,/\[\['system',t\.themeSystem\],\['light',t\.themeLight\],\['dark',t\.themeDark\]\]/);
 assert.equal([...html.matchAll(/20261215ak/g)].length,2);
 assert.ok(!html.includes('Nothing is shown without it')&&html.includes('No prices are shown without it'));
});

test('batch akhir: honest final text in 12 languages',()=>{
 assert.deepEqual(Object.keys(F).sort(),[...LANGS].sort());
 for(const l of LANGS){
  const v=F[l],t=v.t;
  for(const k of ['chartError','venuesNote','faqDataA','noMatchingNews','volume','mainShare',
    'faqLiqA','onePool','askDataLabel','ladderMiddle','pinnedEmpty','insideTitle',
    'previewNote','fxFooter','pinnedTitle','pinCalm','activityStale','secLoading','sourcesBody'])
   assert.ok(typeof t[k]==='string'&&t[k].length>3,`${l}.${k}`);
  assert.ok(!/30/.test(t.chartError),l+' chartError names no range');
  assert.ok(t.venuesNote.includes('24')&&t.faqDataA.includes('24'),l+' saved copy bound');
  for(const p of ['{ref}','{time}','{mode}']) assert.ok(t.faqDataA.includes(p),l+p);
  for(const p of ['{total}','{n}','{main}','{share}']) assert.ok(t.faqLiqA.includes(p),l+p);
  assert.ok(t.previewNote.includes('{k}')&&t.previewNote.includes('{n}'),l);
  assert.ok(t.sourcesBody.includes('CoinGecko')&&t.sourcesBody.includes('GeckoTerminal')&&t.sourcesBody.includes('NYSE'),l);
  assert.ok(!/USDC|SOL\b/.test(t.fxFooter),l+' no settle claim');
  assert.ok(v.help.newsagenda.includes('PPI')&&v.help.newsagenda.includes('FOMC'),l);
  assert.ok(v.pop&&v.detail&&v.k8&&v.help.closed&&v.help.missing,l);}
 assert.match(F.en.pop,/Examples/); assert.match(F.id.pop,/Contoh/);
 assert.match(F.en.t.askDataLabel,/data & rules · not AI/);
 assert.match(F.en.t.volume,/pools used/); assert.match(F.en.t.faqLiqA,/pools used/);
 assert.match(F.en.t.insideTitle,/What TickerOwl checks/);
 assert.match(F.en.help.closed,/session card/);
 assert.match(F.en.help.missing,/retry button/);
 assert.ok(!/until Calm/.test(F.en.t.pinnedTitle+F.en.t.pinCalm));
 assert.ok(!/just happened/.test(F.en.k8)&&!/advanced/i.test(F.en.detail));
 // Renderer wiring: stale activity, dynamic preview count, SEC loading, venue time.
 assert.ok(app.includes('d.stale?`<p><small>${esc(t.activityStale'));
 assert.ok(app.includes('fill(t.previewNote,{k:rows.length'));
 assert.ok(app.includes('t.secLoading||t.catLoading'));
 assert.ok(app.includes('${t.venuesNote}${a.venues.fetchedAt?'));
 assert.ok(app.indexOf('const FINAL_TXT=')<app.indexOf('text();load();'));
});

test('batch akhir: Owl prompt ground truth and generic upstream errors',()=>{
 for(const x of ['You are Owl Assistant inside TickerOwl','UI GROUND TRUTH',
   'never in the footer','6 tabs','20 core tokens plus 80 catalog',
   'no Similar section','no candle chart','no glossary search',
   'phones show 5 pools plus a Show button','every 120 seconds',
   'data is REST','no per-transaction live feed','20 core tokens only',
   'one amount simulator','Never invent a location'])
  assert.ok(ask.includes(x),x);
 assert.ok(!api.includes('e.message'),'no upstream error text in api-core');
});
