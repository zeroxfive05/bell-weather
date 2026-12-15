import test from 'node:test'; import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {liveReading} from '../live-relay.mjs';
import {ASSETS} from '../lib.mjs';
import {createApi} from '../api-core.mjs';
test('security: malformed upstream frames cannot crash relay',()=>{
 const g={c:'G1',n:'solana',ta:ASSETS[0].mint,p:1,r:1,pa:'pool-1',t:1797270956};
 assert.equal(liveReading({...g,t:1e20}),null);
 assert.equal(liveReading({...g,p:'1e999'}),null);
 assert.equal(liveReading({...g,pa:'x'.repeat(500)}),null);
 assert.equal(liveReading({c:'C1',i:'tesla-xstock',vs:'usd',p:1,t:1e20}),null,'C1 has no reader at all');
 assert.match(readFileSync(new URL('../live-relay.mjs',import.meta.url),'utf8'),/!m\|\|typeof m!=='object'/);
});
test('security: inherited keys are not ranges, intervals or languages',async()=>{
 let calls=0; const api=createApi({key:'dummy',fetchImpl:async()=>{calls++;throw new Error('no')}});
 for(const [p,q] of [['/api/chart','asset=tsla&range=__proto__'],['/api/candles','asset=tsla&interval=constructor']]){
  const r=await api.handle(p,new URLSearchParams(q),{ip:'1.1.1.1'}); assert.equal(r.statusCode,400,p)}
 assert.equal(calls,0);
 const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 assert.ok(!/if\(LOCALES\[(urlLang|q\.get)/.test(app)); assert.match(app,/Object\.hasOwn\(LOCALES/);
});
