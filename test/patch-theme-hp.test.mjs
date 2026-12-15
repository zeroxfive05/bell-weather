import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const app=read('public/app.js'),css=read('public/styles.css'),html=read('public/index.html');
test('phone theme in drawer only, desktop header menu kept',()=>{
  assert.match(css,/@media\(max-width:768px\)\{#themeBtn,#themeMenu\{display:none!important\}/);
  // drawer still offers all three and wires them
  assert.match(app,/\[\['system',t\.themeSystem\],\['light',t\.themeLight\],\['dark',t\.themeDark\]\]/);
  assert.match(app,/data-menu-theme[\s\S]*?tickerOwlTheme',b\.dataset\.menuTheme/);
  // desktop header button + menu wiring untouched
  assert.ok(html.includes('id="themeBtn"'));
  assert.match(app,/\$\('#themeBtn'\)\.onclick/);
  assert.equal([...html.matchAll(/20261215ak/g)].length,2);
});
