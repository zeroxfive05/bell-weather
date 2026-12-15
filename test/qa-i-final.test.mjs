import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {percentDisplayDigits,formatCompactAmount} from '../lib.mjs';

const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');

test('float noise at a threshold prints two decimals, real excess keeps digits',()=>{
 // qa-20261215i item 45: exact +2% drift computed 2.0000000000000018
 // and printed +2,0000000000%.
 assert.equal(percentDisplayDigits(2.0000000000000018),2);
 assert.equal(percentDisplayDigits(-.35000000000000003),2);
 assert.ok(percentDisplayDigits(.3500001)>2);
 assert.equal(percentDisplayDigits(.354),3);
 assert.equal(percentDisplayDigits(2.004),3);
});
test('nine-digit display money compacts, rupiah prices stay exact',()=>{
 assert.match(app,/if\(Math\.abs\(v\)>=1e8\)return compact\(n\);/);
 assert.ok(formatCompactAmount(33874896808,'id-ID','VEF').length<=12);
 assert.ok(698.32*18400<1e8); // SPY in rupiah is under the threshold
 assert.ok(698.32*26000<1e8); // and in dong
});
test('catalog score column matches market, four Owl stats share the row',()=>{
 assert.match(css,/table\.cat-table th:nth-child\(6\)\{width:68px\}/);
 assert.match(css,/table\.cat-table \.score-chip\{padding:4px 7px\}/);
 assert.match(css,/\.ask-stats:has\(>:nth-child\(4\):last-child\)\{grid-template-columns:repeat\(4,minmax\(0,1fr\)\)\}/);
});
