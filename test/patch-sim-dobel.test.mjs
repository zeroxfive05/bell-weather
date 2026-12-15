import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const app=read('public/app.js'),css=read('public/styles.css'),html=read('public/index.html');
// User 2026-12-15 21:55 WIB: the small "Try an amount (USD)" simulation on
// the Today checker duplicated the better detail simulator.
test('checker mini simulation gone total: markup, wiring, strings, css',()=>{
  for(const x of ['homeAmount','data-home-amount','checker-amount','checker-presets',
    'checker-result',"$('#homeResult')",'h.jup','h.est','h.amount',
    'View-only simulation','Simulasi lihat saja'])
    assert.ok(!app.includes(x),x+' still in app.js');
  for(const x of ['checker-amount','checker-presets','checker-result'])
    assert.ok(!css.includes(x),x+' still in styles.css');
  const home=app.slice(app.indexOf('const HOME={'),app.indexOf('// Gate 16',app.indexOf('const HOME={')));
  assert.ok(!/(?:amount|est|jup):'/.test(home),'dead HOME sim strings');
  assert.ok(!app.includes('"jup":')&&!app.includes('home:{jup:'),'dead override sim strings');
  // mini-sim disclaimer gone from the checker too (notQuote stays detail/Ask)
  assert.ok(!app.includes('   <small>${esc(t.notQuote)}</small>'));
  // one clear button in its place, same row, detail tab click = exact landing
  assert.ok(app.includes('class="watch checker-sim" id="homeSim"><span>${esc(t.amount)}</span>'));
  assert.match(app,/homeSim'\).onclick=\(\)=>\{selected=a\.id;[^}]*goView\('asset',false\);\s+requestAnimationFrame\(\(\)=>document\.querySelector\('\[data-anchor="d-simulator"\]'\)\?\.click\(\)\)\}/);
  assert.match(css,/\.checker-sim\{[^}]*min-height:48px/);
  assert.equal([...html.matchAll(/20261215ak/g)].length,2);
});
test('detail simulator + Jupiter route check untouched, only amount surface',()=>{
  assert.ok(app.includes('id="d-simulator"')&&app.includes('id="amountNumber"'));
  assert.ok(app.includes('[100,500,1000,5000,25000,100000]'));
  assert.match(app,/jupiterNote/);
  // reachable amount inputs: detail simulator only (coin converter is in
  // the retired coin view, which redirects to market; wallet exit is a
  // holdings estimate with no amount input)
  assert.match(app,/\['coin','fx'\]\.includes\(urlQ\.get\('view'\)\)[^\n]*view='market'/);
  assert.equal([...app.matchAll(/id="amountNumber"/g)].length,1);
});
