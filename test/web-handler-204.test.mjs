import test from 'node:test';
import assert from 'node:assert/strict';
import {createWebHandler} from '../api-core.mjs';
test('web handler 204 has null body, not 500',async()=>{
  const h=createWebHandler({handle:async()=>({statusCode:204,body:'',headers:{'cache-control':'no-store'}}),ask:async()=>null});
  const r=await h(new Request('http://x/api/live?asset=tsla'),{});
  assert.equal(r.status,204); assert.equal(await r.text(),'');
});
