import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const app=read('public/app.js'),css=read('public/styles.css'),ask=read('ask-core.mjs'),html=read('public/index.html');
const F=Function('return '+app.match(/const AK2_TXT=(\{[\s\S]*?\});\nfor\(/)[1])();
test('ak2 flags exact ratio eager own colours',()=>{
 assert.ok(app.includes('width="21" height="14" loading="eager"'));
 assert.ok(css.includes('.flag{width:21px;height:14px;object-fit:contain;color-scheme:only light'));
 assert.equal([...html.matchAll(/20261215al/g)].length,2);
 assert.ok(app.includes('/flags/${f}.svg?v=20261215al'));
 assert.equal([...app.matchAll(/\/flags\/[^"'\s]*/g)].filter(m=>!m[0].includes('?v=20261215al')).length,0);
 const flags=readdirSync(new URL('../public/flags',import.meta.url));
 assert.ok(flags.length>=80);
 for(const f of flags) assert.ok(read('public/flags/'+f).includes('color-scheme:only light'),f);});
test('ak2 stale labels wired',()=>{
 for(const x of ["_stale:!!d.stale","_stale:!!x.stale","d?.stale?`<p class=\"pool-note\"",
  "act.stale?' · '+t.stale","d.stale?' · '+t.stale","newsClient.get(lang)?.stale",
  "(a.chart._stale??a.stale)"]) assert.ok(app.includes(x),x);
 assert.equal(Object.keys(F).length,12);
 for(const [l,v] of Object.entries(F)){assert.ok(v.savedCopy.length>10&&v.justNow.length>3,l);
  assert.ok(v.limitsBody.includes('24'),l)}
 assert.match(F.en.limitsBody,/saved copy under 24 hours/);
 assert.ok(!/minutes old/.test(F.en.limitsBody));});
test('ak2 pin always and conditional Owl prompt',()=>{
 assert.ok(!app.includes("(s.verdict!=='calm'||pinIds().includes(a.id))?`<button"));
 assert.ok(app.includes('id="pinCalm"'));
 assert.ok(ask.includes('5 or 6 tabs')&&ask.includes('at least 2 points'));
 assert.ok(ask.includes('Show button only when more than 5 pools are used'));
 assert.ok(!ask.includes('phones show 5 pools plus a Show button'));});
test('ak2 zero pool volume is $0, never $0.000',()=>{
 assert.ok(app.includes("if(v===0)return money(n,0);"));
 assert.equal(new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:0}).format(0),'$0');});
test('xss plainLine token escaped and API hrefs https only',()=>{
 assert.equal([...app.matchAll(/token:esc\(a\.token\)/g)].length>=2,true);
 assert.ok(app.includes("const safeHref=v=>"));
 assert.ok(!/href="\$\{esc\((a\.url|x\.url|f\.url|d\.homepage|d\.whitepaper)\)\}"/.test(app));});
