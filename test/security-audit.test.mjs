import test from 'node:test'; import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createApi} from '../api-core.mjs';
test('security: inherited keys are not ranges or languages',async()=>{
 let calls=0; const api=createApi({key:'dummy',fetchImpl:async()=>{calls++;throw new Error('no')}});
 for(const [p,q] of [['/api/chart','asset=tsla&range=__proto__'],['/api/chart','asset=tsla&range=constructor']]){
  const r=await api.handle(p,new URLSearchParams(q),{ip:'1.1.1.1'}); assert.equal(r.statusCode,400,p)}
 assert.equal(calls,0);
 const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 assert.ok(!/if\(LOCALES\[(urlLang|q\.get)/.test(app)); assert.match(app,/Object\.hasOwn\(LOCALES/);
});
