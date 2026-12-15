import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os'; import {join} from 'node:path';
import {createTickerOwlServer} from '../server.mjs';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');

test('metadata/manifest: icons real, canonical+share tags, no SW claim',async()=>{
 const [html,manRaw,app]=await Promise.all([read('public/index.html'),read('public/manifest.webmanifest'),read('public/app.js')]);
 const man=JSON.parse(manRaw);
 assert.equal(man.start_url,'/'); assert.equal(man.scope,'/'); assert.equal(man.display,'standalone');
 for(const i of man.icons){
  const b=await readFile(new URL('../public'+i.src,import.meta.url));
  assert.equal(b.subarray(1,4).toString(),'PNG',i.src);
  assert.equal(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`,i.sizes,i.src+' IHDR matches manifest');
 }
 assert.ok(man.icons.some(i=>i.purpose==='maskable'));
 for(const x of ['rel="canonical"','og:title','og:image','og:site_name','twitter:card','twitter:image:alt','rel="manifest"','apple-touch-icon','color-scheme'])assert.ok(html.includes(x),x);
 // versioned JS/CSS must agree, or an old-cache phone mixes builds
 const vs=[...html.matchAll(/(?:app\.js|styles\.css)\?v=([^"]+)/g)].map(m=>m[1]);
 assert.equal(vs.length,2); assert.equal(vs[0],vs[1]);
 assert.doesNotMatch(app,/serviceWorker\.register/,'no offline shell is promised');
});

test('deep link/share regressions stay in the client',async()=>{
 const app=await read('public/app.js');
 assert.match(app,/for\(const k of \['view','asset','lang','list'\]\)if\(urlQ\.has\(k\)\)urlQ\.set\(k,urlQ\.get\(k\)\.trim\(\)\.toLowerCase\(\)\)/);
 assert.match(app,/if\(q\.has\(k\)\)q\.set\(k,q\.get\(k\)\.trim\(\)\.toLowerCase\(\)\)/,'popstate too');
 assert.doesNotMatch(app,/history\.replaceState\(null/,'nav depth never wiped');
 assert.match(app,/a\.live\?\.at\|\|a\.freshness\?\.poolsFetchedAt/,'shared price stamped with its own check time');
 assert.match(app,/addEventListener\('pageshow',e=>\{if\(e\.persisted/,'bfcache re-check');
 assert.ok((app.match(/u\.hash=''/g)||[]).length>=3,'stale #main not carried into sync/share URLs');
});

test('404: branded HTML for page navigation, JSON for fetches',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'tickerowl-404-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 await writeFile(join(dir,'index.html'),'ok');
 await writeFile(join(dir,'404.html'),await read('public/404.html'));
 await writeFile(join(dir,'lib.mjs'),'export const x=1;');
 const server=createTickerOwlServer({api:{mode:'public',async handle(){return null},async ask(){}},
  publicRoot:dir,libPath:join(dir,'lib.mjs'),env:{}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 t.after(()=>new Promise(r=>server.close(r)));
 const base=`http://127.0.0.1:${server.address().port}`;
 let r=await fetch(base+'/asset/tsla',{headers:{accept:'text/html'}});
 assert.equal(r.status,404); assert.match(r.headers.get('content-type'),/text\/html/);
 const body=await r.text(); assert.match(body,/TickerOwl/); assert.match(body,/noindex/);
 assert.doesNotMatch(body,/tickerowl\.netlify\.app/,'404 works on either host');
 r=await fetch(base+'/missing.png'); assert.equal(r.status,404);
 assert.equal((await r.json()).error,'not found');
 r=await fetch(base+'/api/nope',{headers:{accept:'text/html'}});
 assert.equal(r.status,404); assert.equal((await r.json()).error,'not found','API stays JSON');
});

test('rebase: maskable icon cache header exists exactly once per host config',async()=>{
 // Perf landed this header in all three places before the metadata patch
 // was rebased; its _headers/netlify.toml hunks still applied cleanly at
 // end of file and would have duplicated the rule.
 for(const p of ['public/_headers','netlify.toml','server.mjs']){
  const s=await read(p);
  assert.equal((s.match(/icon-maskable-512\.png/g)||[]).length,1,p+' not duplicated');
 }
});
