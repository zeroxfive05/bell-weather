import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {validDailySnapshot,compareDailySnapshot,storedIds} from '../lib.mjs';
const NOW=1_800_000_000_000;
const assets=[{id:'tsla',summary:{verdict:'calm',points:6,main:{price:360}}}];
test('future daily snapshot does not stick at tooSoon forever',()=>{
 const s={version:1,at:NOW+365*864e5,assets:{tsla:{verdict:'wait',points:2,price:300}}};
 assert.equal(compareDailySnapshot(s,assets,['tsla'],NOW).state,'first');});
test('daily snapshot rejects out-of-range points and string price',()=>{
 assert.equal(validDailySnapshot({version:1,at:NOW,assets:{tsla:{verdict:'calm',points:999,price:300}}}),null);
 assert.equal(validDailySnapshot({version:1,at:NOW,assets:{tsla:{verdict:'calm',points:6,price:'300'}}}),null);
 assert.ok(validDailySnapshot({version:1,at:NOW,assets:{tsla:{verdict:'calm',points:6,price:300}}}));});
test('stored ids: format, dedupe, cap, corrupt input',()=>{
 assert.deepEqual(storedIds(['tsla','tsla','BAD ID','x',42,null,'mu'],150),['tsla','mu']);
 assert.equal(storedIds(Array.from({length:5000},(_,i)=>'a'+i),150).length,150);
 assert.deepEqual(storedIds('tsla',6),[]);assert.deepEqual(storedIds(null,6),[]);});
test('app: recent write survives corrupt JSON; migration survives quota',()=>{
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 assert.match(src,/storedIds\(JSON\.parse\(store\.get\('tickerOwlRecent'\)\|\|'\[\]'\),6\)|catch\{old=\[\]\}/);
 assert.doesNotMatch(src,/if\(old!==null\)\{localStorage\.setItem\(k,old\);return old\}/);});
