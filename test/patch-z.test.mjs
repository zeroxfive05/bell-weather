import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const app=read('public/app.js'),css=read('public/styles.css');

test('patch z: six-word glossary has no search or dead wiring',()=>{
  assert.ok(!/learnGloss|lr-search|st\.gloss|_glossFocus|applyGloss/.test(app));
  assert.match(app,/Six plain words only/);
});

test('detail sections full width in order, tab bar jumps (user 2026-12-15)',()=>{
  assert.match(css,/\.v-check-list\{flex:1;display:flex;flex-direction:column\}/);
  assert.ok(app.includes('data-anchor="${id}"'));
  assert.match(css,/\.tools\{grid-template-columns:minmax\(0,1fr\)\}/);
  assert.ok(app.includes('<section class="history-card" id="d-history">')&&!app.includes('d-similar'));
  assert.ok(app.indexOf('id="d-simulator"')<app.indexOf('id="d-pools"'));
});

test('patch z: Owl Assistant follows the page container',()=>{
  assert.match(css,/body\[data-view=ask\] \.ask-panel\{max-width:none;margin-inline:0;width:100%\}/);
});

test('patch z: Market menu has no duplicate distance-map row, Today map stays',()=>{
  assert.ok(!/\['heat',ICON\.grid/.test(app));
  assert.ok(!/act==='heat'/.test(app));
  assert.match(app,/class="hl-card heat-card"/);
});

test('patch z: clear System/Light/Dark theme picker, no forced recolour',()=>{
  assert.match(app,/data-theme-pick/);
  assert.match(app,/\['system',THEME_ICON\.system,t\.themeSystem\],\['light',THEME_ICON\.sun,t\.themeLight\],\['dark',THEME_ICON\.moon,t\.themeDark\]/);
  assert.match(css,/html\[data-theme=light\]\{color-scheme:only light\}/);
  assert.match(css,/html\[data-theme=dark\]\{color-scheme:only dark\}/);
});
