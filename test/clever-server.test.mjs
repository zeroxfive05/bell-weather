import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import http from 'node:http';
import {brotliDecompressSync,gunzipSync} from 'node:zlib';
import {clientIp,createTickerOwlServer} from '../server.mjs';

test('Clever proxy IP: only the load-balancer-appended last address is trusted',()=>{
  const req=(socket,xff)=>({socket:{remoteAddress:socket},headers:{'x-forwarded-for':xff}});
  const env={CC_REVERSE_PROXY_IPS:'10.0.0.8, 2001:db8::8'};
  assert.equal(clientIp(req('::ffff:10.0.0.8','1.1.1.1, 203.0.113.9'),env),'203.0.113.9');
  assert.equal(clientIp(req('198.51.100.4','1.1.1.1'),env),'198.51.100.4','direct client cannot spoof its bucket');
  assert.equal(clientIp(req('10.0.0.8','not-an-ip'),env),'10.0.0.8');
  assert.equal(clientIp(req('127.0.0.1','203.0.113.9'),{}),'127.0.0.1');
});

test('plain Node host: headers, MIME, compression, validators, API and path safety',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'tickerowl-clever-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  await mkdir(join(dir,'logos'));
  await writeFile(join(dir,'index.html'),`<!doctype html><link rel="canonical" href="https://tickerowl.netlify.app/">${'x'.repeat(1500)}`);
  await writeFile(join(dir,'app.js'),'console.log("owl");\n'.repeat(100));
  await writeFile(join(dir,'manifest.webmanifest'),'{"name":"TickerOwl"}');
  await writeFile(join(dir,'favicon.ico'),Buffer.from([0,0,1,0]));
  await writeFile(join(dir,'logos','a.png'),Buffer.from([137,80,78,71]));
  await writeFile(join(dir,'_headers'),'secret-ish config');
  // Junk that really exists on disk must still never be served.
  for(const name of ['app.js.orig','app.js.rej','app.js.bak','app.js~',
      '.app.js.swp','debug.log','app.js.map','bundle.zip','scratch.tmp',
      'DEBUG.LOG','.env.local'])
    await writeFile(join(dir,name),'junk');
  await writeFile(join(dir,'logos','debug.log'),'junk');
  await writeFile(join(dir,'lib.mjs'),'export const owl=1;\n');

  const seen=[];
  const api={
    mode:'public',
    async handle(path,params,{ip}){
      seen.push({path,ip});
      if(path==='/api/health') return {statusCode:200,headers:{'content-type':'application/json','cache-control':'no-store'},body:'{"ok":true,"mode":"public"}'};
      if(path==='/api/assets') return {statusCode:200,headers:{'content-type':'application/json','cache-control':'public, max-age=30','content-security-policy':"default-src 'none'"},body:JSON.stringify({assets:'y'.repeat(2000)})};
      if(path==='/api/img') return {statusCode:200,headers:{'content-type':'image/png','cache-control':'public, max-age=604800','netlify-cdn-cache-control':'public, durable'},body:Buffer.from([137,80,78,71])};
      return null;
    },
    async ask(raw,{ip}){ seen.push({path:'/api/ask',ip,raw}); return {statusCode:200,headers:{'content-type':'application/json','cache-control':'no-store'},body:'{"answer":"ok"}'}; }
  };
  const server=createTickerOwlServer({api,publicRoot:dir,libPath:join(dir,'lib.mjs'),
    env:{TICKEROWL_PUBLIC_ORIGIN:'https://tickerowl.cleverapps.io'}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base=`http://127.0.0.1:${server.address().port}`;
  const raw=(path,options={})=>new Promise((resolve,reject)=>{
    const req=http.request(base+path,{method:options.method||'GET',
      headers:{'accept-encoding':'identity',...options.headers}},res=>{
      const chunks=[]; res.on('data',c=>chunks.push(c)); res.on('end',()=>resolve({
        r:{status:res.statusCode,headers:{get:name=>res.headers[name.toLowerCase()]??null}},
        body:Buffer.concat(chunks)}));
    });
    req.on('error',reject); req.end(options.body);
  });

  let {r,body}=await raw('/');
  assert.equal(r.status,200);
  assert.match(body.toString(),/https:\/\/tickerowl\.cleverapps\.io\//);
  assert.doesNotMatch(body.toString(),/tickerowl\.netlify\.app/);
  assert.equal(r.headers.get('cache-control'),'no-cache, must-revalidate');
  assert.equal(r.headers.get('x-frame-options'),'SAMEORIGIN');
  assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'self'/);
  const etag=r.headers.get('etag'); assert.ok(etag);
  ({r,body}=await raw('/',{headers:{'if-none-match':etag}}));
  assert.equal(r.status,304); assert.equal(body.length,0);

  ({r,body}=await raw('/app.js?v=final',{headers:{'accept-encoding':'br'}}));
  assert.equal(r.headers.get('content-encoding'),'br');
  assert.equal(r.headers.get('vary'),'Accept-Encoding');
  assert.equal(r.headers.get('cache-control'),'public, max-age=31536000, immutable');
  assert.match(brotliDecompressSync(body).toString(),/console\.log/);
  ({r}=await raw('/app.js'));
  assert.equal(r.headers.get('cache-control'),'no-cache, must-revalidate','unversioned JS cannot pin an old build');

  ({r}=await raw('/manifest.webmanifest'));
  assert.equal(r.headers.get('content-type'),'application/manifest+json');
  ({r}=await raw('/favicon.ico'));
  assert.equal(r.headers.get('content-type'),'image/x-icon');
  ({r}=await raw('/logos/a.png',{headers:{'accept-encoding':'br, gzip'}}));
  assert.equal(r.headers.get('content-encoding'),null,'images are not recompressed');
  assert.equal(r.headers.get('cache-control'),'public, max-age=604800');
  ({r}=await raw('/lib.mjs'));
  assert.match(r.headers.get('content-type'),/text\/javascript/);
  assert.equal(r.headers.get('cache-control'),'no-cache, must-revalidate');

  ({r,body}=await raw('/api/assets',{headers:{'accept-encoding':'gzip','x-forwarded-for':'1.1.1.1'}}));
  assert.equal(r.headers.get('content-encoding'),'gzip');
  assert.equal(r.headers.get('cache-control'),'public, max-age=30','api-core policy is preserved');
  assert.equal(r.headers.get('netlify-cdn-cache-control'),null);
  assert.ok(JSON.parse(gunzipSync(body)).assets);
  assert.equal(seen.at(-1).ip,'127.0.0.1','untrusted forwarded header ignored');

  ({r}=await raw('/api/img'));
  assert.equal(r.headers.get('netlify-cdn-cache-control'),null,'foreign CDN header stripped');
  ({r,body}=await raw('/api/health',{method:'HEAD'}));
  assert.equal(r.status,200); assert.equal(body.length,0);
  const before=seen.length;
  ({r}=await raw('/api/assets',{method:'HEAD'}));
  assert.equal(r.status,405); assert.equal(seen.length,before,'HEAD never spends a cold snapshot');

  ({r}=await raw('/api/ask',{method:'POST',headers:{'content-type':'application/json','accept-encoding':'br'},body:'{"question":"x"}'}));
  assert.equal(r.status,200); assert.equal(r.headers.get('content-encoding'),null);
  assert.equal(r.headers.get('cache-control'),'no-store');

  for(const path of ['/_headers','/.env','/%2e%2e/server.mjs','/logos/%2e%2e/_headers',
      '/app.js.orig','/app.js.rej','/app.js.bak','/app.js~','/.app.js.swp',
      '/debug.log','/app.js.map','/bundle.zip','/scratch.tmp','/DEBUG.LOG',
      '/.env.local','/logos/debug.log']){
    ({r}=await raw(path)); assert.equal(r.status,404,path);
  }
});
