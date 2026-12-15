import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ASSETS} from '../lib.mjs';
import {CATALOG} from '../catalog.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const app=read('public/app.js'),html=read('public/index.html');
test('patch ant: gap map is core only, ANT stays in catalog',()=>{
  assert.equal(ASSETS.length,20);
  assert.ok(!ASSETS.some(a=>a.id==='ant'));
  assert.ok(CATALOG.some(a=>a.id==='ant'),'ANT must stay searchable in catalog');
  // Catalog rows merged into data.assets carry catalog:true; tiles exclude them.
  assert.match(app,/const tiles=data\.assets\.filter\(a=>!a\.catalog&&a\.summary&&hasOutsideRef\(a\.summary\)\)/);
  assert.equal([...html.matchAll(/20261215am/g)].length,2);
});
