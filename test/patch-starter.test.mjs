import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const app=read('public/app.js'),css=read('public/styles.css'),html=read('public/index.html');
test('starter steps: one marker, clicks kept, compact layout',()=>{
  const sec=app.match(/lr-sec lr-starter[\s\S]*?<\/ol><\/section>/)?.[0]||'';
  assert.ok(sec&&!/lr-step-ico/.test(sec));
  for(const go of ['market','live','checks'])assert.ok(sec.includes(`'${go}'`));
  assert.match(app,/data-lr-step[\s\S]*?goView\('market'\)[\s\S]*?'learnLive':'methodCard'/);
  assert.match(css,/\.lr-steps li\+li\{border-top/);
  assert.equal([...html.matchAll(/20261215aj/g)].length,2);
});
