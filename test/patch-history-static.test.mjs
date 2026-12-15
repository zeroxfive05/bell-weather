import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
test('history static, FAQ compact accordion closed (user 2026-12-15 21:41)',()=>{
  assert.ok(app.includes('<section class="history-card" id="d-history"><h3>'));
  assert.ok(app.includes('<details class="faq-item"><summary><span>'));
  assert.ok(!app.includes('<details class="faq-item" open'));
  assert.ok(!/history-card fold|faq-item fold|d-similar/.test(app));
  assert.match(css,/\.faq-item summary::after\{content:"\+"/);
  assert.match(css,/\.faq-item\[open\] summary::after/);
});

test('starter guide reopen is a clear button, not plain text',()=>{
  assert.ok(app.includes('id="guideReopen"><span>')&&app.includes('lr-reopen-go'));
  assert.match(css,/\.lr-starter \.lr-textbtn\{display:inline-flex[^}]*border:1px solid var\(--mintline\)[^}]*background:var\(--mint\)/);
});
