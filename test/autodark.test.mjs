import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Auto Dark guard (2026-12-15): the page declares both schemes before any
// CSS, and images opt out of browser recolouring per element. Rendered
// pixel proof lives with the patch; this keeps the declarations from
// silently disappearing.
test('color-scheme meta comes before the stylesheet',async()=>{
  const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
  const meta=html.indexOf('<meta name="color-scheme" content="light dark">');
  assert.ok(meta>-1,'meta color-scheme light dark');
  assert.ok(meta<html.indexOf('styles.css'),'meta before CSS');
  assert.ok(meta<html.indexOf('<script'),'meta before theme script');
});
test('images keep their colours under Auto Dark',async()=>{
  const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
  assert.match(css,/(?:^|\n)img\{color-scheme:only light\}/);
  assert.match(css,/\.logo-light\{background:var\(--paper\);forced-color-adjust:none\}/);
  assert.doesNotMatch(css,/img\{[^}]*filter:/,'no filter hack on images');
});
