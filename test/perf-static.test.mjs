import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {join} from 'node:path';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');

test('static performance: backup/junk files cannot ship or be served',async()=>{
  const [toml,server,ignore]=await Promise.all([
    read('netlify.toml'),read('server.mjs'),read('.gitignore')]);
  // One junk list in three places: .gitignore (repo), the Netlify build
  // (publish directory) and the plain-Node local server.
  // A log/rej/zip dropped into public/ must be stopped by all three.
  const exts=['orig','rej','bak','swp','log','map','zip','tmp'];
  // The build rebuilds dist/ from scratch, so a file already dropped
  // from public/ cannot ship again from a dirty local folder.
  assert.match(toml,/npm test && rm -rf dist && mkdir -p dist/);
  assert.match(toml,/find dist -type f .* -delete/);
  for(const ext of exts) assert.ok(toml.includes(`-iname '*.${ext}'`),`build drops *.${ext}`);
  for(const name of ['*~','.DS_Store','.env','.env.*'])
    assert.ok(toml.includes(`-iname '${name}'`),`build drops ${name}`);
  assert.ok(server.includes(String.raw`/\.(?:orig|rej|bak|swp|log|map|zip|tmp)$|~$/i`));
  const ignored=ignore.split('\n');
  for(const pattern of ['.env','.env.*','!.env.example','*~','.DS_Store',
      ...exts.map(ext=>`*.${ext}`)])
    assert.ok(ignored.includes(pattern),pattern);
  assert.ok(ignored.indexOf('!.env.example')>ignored.indexOf('.env.*'),
    'the .env.example negation must come after .env.* to take effect');
  const walk=async dir=>{
    for(const entry of await readdir(dir,{withFileTypes:true})){
      const path=join(dir,entry.name);
      if(entry.isDirectory()) await walk(path);
      else assert.doesNotMatch(entry.name,
        /\.(?:orig|rej|bak|swp|log|map|zip|tmp)$|~$|^\.DS_Store$|^\.env(?:\.|$)/i,path);
    }
  };
  await walk(new URL('public/',root).pathname);
});

test('static performance: small logo slots use 96px WebP, install icons stay PNG',async()=>{
  const [js,html,css,manifest,headers,toml]=await Promise.all([
    read('public/app.js'),read('public/index.html'),read('public/styles.css'),
    read('public/manifest.webmanifest'),read('public/_headers'),read('netlify.toml')]);
  assert.equal((js.match(/\/logos\/\$\{a\.id\}\.webp/g)||[]).length,4);
  assert.doesNotMatch(js,/\/logos\/\$\{a\.id\}\.png/);
  assert.match(html,/brand-mark" src="\/icon-96\.webp"/);
  assert.match(css,/url\(\/icon-96\.webp\) center\/64px/);
  assert.match(manifest,/icon-192\.png/);
  assert.match(manifest,/icon-maskable-512\.png/);
  for(const config of [headers,toml]){
    assert.match(config,/icon-96\.webp/);
    assert.match(config,/icon-maskable-512\.png/);
  }
  const ids=['tsla','aapl','nvda','googl','amzn','mstr','spy','qqq','msft','meta','crcl','coin','gld','slv'];
  // The 14 old PNG logos (266,465 bytes) were deleted; the UI only uses WebP.
  let webp=0;
  for(const id of ids){
    await assert.rejects(stat(new URL(`public/logos/${id}.png`,root)),id);
    const b=await readFile(new URL(`public/logos/${id}.webp`,root));
    assert.equal(b.subarray(0,4).toString(),'RIFF',id);
    assert.equal(b.subarray(8,12).toString(),'WEBP',id);
    webp+=b.length;
  }
  assert.ok(webp<266465/4,`${webp} WebP bytes`);
  const [iconPng,iconWebp]=await Promise.all([
    stat(new URL('public/icon-192.png',root)),
    stat(new URL('public/icon-96.webp',root))]);
  assert.ok(iconWebp.size<iconPng.size/8);
});
