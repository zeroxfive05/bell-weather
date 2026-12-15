import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const app=read('public/app.js'),css=read('public/styles.css');
test('CoinGecko Terms attribution on data panels',()=>{
 assert.ok(app.includes('>Powered by Coingecko</a>'));
 assert.ok(app.includes('href="https://www.coingecko.com"'));
 assert.ok(!app.includes('Data by CoinGecko</a>'));
 for(const x of ['.checker-card','#assets','.catalog-card','.preview-card','#detail .chart-tool','#d-simulator','#d-pools','#d-news','.history-card','#activity .activity','.wallet-grid','.ask-a'])assert.ok(app.includes(x),x);
 assert.ok((app.match(/attributeData\(\);/g)||[]).length>=3);
 assert.ok(css.includes('.cg-attr{'));});
