import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const app=read('public/app.js'),css=read('public/styles.css'),html=read('public/index.html');

test('patch y: since-last-check card renders on Watch only, never Today',()=>{
  // Conditional render: the card markup exists only for view==='watch'.
  assert.match(app,/\$\{view==='watch'\?`<article class="daily-card since-card">/);
  assert.equal([...app.matchAll(/daily-card since-card/g)].length,1);
  // CSS belt: Today hides since + pinned; desktop Today drops the empty
  // breadth row (session briefing lives in the checker rail there).
  assert.match(css,/body\[data-view=today\] #breadth \.pin-card,\s*body\[data-view=today\] #breadth \.since-card\{display:none\}/);
  assert.ok(!/body\[data-view=watch\] #breadth \.since-card\{display:none\}/.test(css),
    'since must stay visible on Watch');
  assert.match(css,/@media\(min-width:1024px\)\{\s*body\[data-view=today\] #breadth\{display:none\}/);
  // Watch stacks since over pinned full width; Today session full width.
  assert.match(css,/body\[data-view=watch\] #breadth \.daily-grid,\s*body\[data-view=today\] #breadth \.daily-grid\{grid-template-columns:minmax\(0,1fr\)\}/);
});

test('patch y: snapshot saving and comparison logic untouched',()=>{
  // First check still saved on data load, comparison still 4h-gated.
  assert.match(app,/store\.set\('tickerOwlDailySnapshot',JSON\.stringify\(makeDailySnapshot\(fresh\.assets,at\)\)\)/);
  assert.match(app,/updateDailySession\(fresh\);data=fresh/);
  assert.match(app,/compareDailySnapshot\(dailySession\.baseline,data\.assets,ids,at\)/);
  const lib=read('lib.mjs');
  assert.match(lib,/export const DAILY_GAP_MS=4\*60\*60\*1000;/);
});

test('patch y: build version z, README names the Watch location',()=>{
  assert.equal([...html.matchAll(/20261215aj/g)].length,2);
  assert.ok(!/20261215[wxyz](?![a-z])/.test(html));
  assert.match(read('README.md'),/\*\*Since your last check\*\* \(on the Watch page, not Today\)/);
});

test('patch y: since card is compact (counts + top 3, never 20 rows/chips)',()=>{
  assert.match(app,/const sinceTop=cmp\?\.rows\.length\?\[\.\.\.cmp\.rows\]\.sort/);
  assert.match(app,/\.slice\(0,3\):\[\];/);
  assert.match(app,/class="since-summary"/);
  assert.match(app,/sinceAssets\.slice\(0,3\)/);
  assert.ok(!/cmp\.rows\.map\(r=>/.test(app),'ready state must not render every row');
  assert.ok(!/ids\.map\(id=>data\.assets\.find/.test(app.split('sinceBody')[1].split('const pins')[0]),
    'first-check state must not render every chip');
  assert.match(css,/\.since-summary\{display:flex/);
});

test('patch y: small Powered by Netlify footer link, badge untouched, CoinGecko clear',()=>{
  assert.equal([...app.matchAll(/Powered by Netlify/g)].length,1);
  assert.match(app,/class="attr-row host-credit"><small lang="en">Powered by Netlify<\/small><a href="https:\/\/www\.netlify\.com"/);
  assert.match(app,/Powered by Coingecko/);
  assert.match(app,/host-badge/);
  assert.ok(!/netlify[^\n]{0,80}display:\s*none/i.test(css),'injected badge must never be hidden');
  assert.match(css,/\.host-credit a\{color:var\(--muted\);font-size:12\.5px/);
});
