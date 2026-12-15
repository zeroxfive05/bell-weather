import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const app=read('public/app.js'),css=read('public/styles.css'),html=read('public/index.html');
test('detail bar order matches sections, FAQ after history, no similar',()=>{
  assert.ok(app.includes("[['d-summary',t.tabSummary],['d-simulator',t.tabSimulator],['d-pools',t.tabPools],['d-news',t.tabNews],['d-info',t.tabInfo],['d-history',t.tabHistory]]"));
  assert.ok(app.includes("detailExtraHTML(a,s)+'<section id=\"activity\"></section><section id=\"extras\"></section>'+historyHTML(a)+assetFaqHTML(a,s,m,logo)"));
  assert.ok(!app.includes('d-similar'));
  // one scrollspy winner: latest section past the line, bottom forces last
  assert.match(app,/if\(y<=170&&y>top\+4\)\{on=el;top=y\}/);
  assert.match(app,/scrollHeight-4&&els\.length\)on=els\.at\(-1\)/);
});
test('desktop shows every pool used, phone keeps five plus toggle',()=>{
  assert.match(css,/@media\(min-width:769px\)\{\.pool-row\.pool-extra\{display:grid\}\s+\.pools-toggle\{display:none\}/);
  assert.match(css,/\.pools-shown-wide\{display:inline\}/);
  // wide Showing line counts all pools, narrow counts the folded five
  assert.ok(app.includes('class="pools-shown-wide">${fill(t.poolsShown,{n:s.pools.length,'));
  assert.ok(app.includes('class="pools-shown-narrow">${fill(t.poolsShown,{n:poolsExpanded?s.pools.length:Math.min(5,s.pools.length),'));
  assert.ok(app.includes('id="poolsToggle"'));
  assert.equal([...html.matchAll(/20261215al/g)].length,2);
});

test('simulator title is Try an amount in all 12, no buy promise',()=>{
  for(const x of ['Try an amount','Coba nominal','Prueba una cantidad','Teste um valor','Thử một số tiền','试一个金额','金額を試す','금액 시험','रकम आज़माएँ','Essayer un montant','Bir tutar deneyin','ลองใส่ยอด'])
    assert.ok(app.includes(x),x);
  for(const x of ['If you buy…','Kalau beli sebesar…','Si compras…','如果你买入…']) assert.ok(!app.includes(x),x);
});
