import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createApi} from '../api-core.mjs';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const app=read('public/app.js'),css=read('public/styles.css'),html=read('public/index.html');

test('patch x: header search + US status on every view, PC and phone',()=>{
  assert.match(css,/body\[data-view\] \.head-search\{display:flex;visibility:visible\}/);
  const tail=css.slice(css.indexOf('Patch x (2026-12-15)'));
  assert.ok(!/head-search\{display:none\}/.test(tail),'no per-view hiding in patch block');
  assert.match(html,/id="headSearch"/);assert.match(html,/id="market" class="pill"/);
});

test('patch x: area chart only, no candle mode anywhere in the app',()=>{
  for(const f of ['public/app.js','public/styles.css','public/index.html','api-core.mjs','lib.mjs','catalog.mjs','README.md','DEPLOY.md'])
    assert.ok(!/candle/i.test(read(f)),f);
  assert.ok(!/data-chart-mode|data-interval|mode-seg|tf-seg/.test(app+css));
  assert.match(app,/Area is the only/);
  // compact area readout: date + price, no hint sentence
  assert.match(app,/read\.innerHTML=`<span>\$\{full\(cts\)\}<\/span><b>\$\{money\(cv\)\}<\/b>`;/);
});

test('patch x: soon/rail cards jump to the exact agenda event',()=>{
  assert.match(app,/data-agenda-event="\$\{esc\(e\.kind\+'\|'\+e\.at\)\}"/);
  assert.equal([...app.matchAll(/data-agenda-event=/g)].length,2,'soon card + rail');
  assert.match(app,/function goAgendaEvent\(key\)/);
  assert.match(app,/agendaRange='all'/,'range guard widens only when needed');
  assert.match(app,/id="\$\{agendaEventId\(e\)\}"/,'stable row id');
  assert.match(css,/\.cal-row\[id\]\{scroll-margin-top:140px\}/);
  assert.match(css,/\.cal-row:focus\{outline:3px/);
  // P1 siblings: agenda CTAs land on #agenda, pool without URL has no arrow,
  // ask settings opens the drawer on phones.
  assert.match(app,/g\.dataset\.goView==='news'\)menuGo\('agenda'\)/);
  assert.match(app,/b\.dataset\.askView==='news'\?menuGo\('agenda'\)/);
  assert.match(app,/innerWidth<=768\)openMenu\(\)/);
  assert.match(app,/\$\{url\?`<span class="pool-go"/);
});

test('patch x: detail width, sticky clearance, since/pinned, four prices',()=>{
  assert.match(css,/@media\(min-width:900px\) and \(max-width:1023px\)\{\s*\.tools\{grid-template-columns:minmax\(0,\.9fr\) minmax\(0,1\.1fr\)\}/);
  assert.match(css,/#d-simulator\{width:min\(100%,640px\);justify-self:center\}/);
  assert.match(css,/@media\(min-width:900px\) and \(max-width:1100px\)\{\s*\.checks\{grid-template-columns:repeat\(3/);
  assert.match(css,/\.chart-tool\{scroll-margin-top:140px\}/);
  assert.match(app,/daily-card since-card/);assert.match(app,/daily-card pin-card/);
  assert.match(css,/body\[data-view=today\] #breadth \.pin-card,\s*body\[data-view=today\] #breadth \.since-card\{display:none\}/); // patch y: since moved to Watch
  assert.match(css,/\.ladder-grid \.rung\.low-rung\{background:var\(--inset\)/);
  assert.match(css,/\.ladder-grid \.rung\.main-rung\{border:2px solid var\(--teal\)\}/);
});

test('patch x: Owl phone composer sticky, stacked clearances gone',()=>{
  assert.match(css,/body\[data-view=ask\] \.ask-form\{position:sticky/);
  assert.match(css,/body\[data-view=ask\] #ask\{min-height:0\}/);
  assert.match(css,/body\[data-view=ask\] \.fine\{padding-bottom:0\}/);
  assert.match(css,/body\.host-badge\[data-view=ask\] footer\{padding-bottom:calc\(154px/);
});

test('patch x: one nominal for checker and simulator',()=>{
  assert.match(app,/function syncAmountInputs\(source\)/);
  assert.match(app,/\[100,500,1000\]\.map\(v=>`<button type="button" class="\$\{amount===v\?'on':''\}" data-home-amount=/,
    'checker presets match simulator presets');
  assert.match(app,/amount=raw\/rate\(\);syncAmountInputs\('home'\)/);
  assert.match(app,/syncAmountInputs\(keepInput\?'detail':null\)/);
});

test('patch x: build version x, repo links, no render host',()=>{
  assert.equal([...html.matchAll(/20261215aa/g)].length,2); // bumped by patch z
  assert.ok(!/20261215[wxyz](?![a-z])/.test(html));
  assert.ok(!/bell-weather/.test(app+read('README.md')+read('DEPLOY.md')));
  assert.match(app,/github\.com\/zeroxfive05\/tickerowl/);
  assert.equal(existsSync(new URL('../render.yaml',import.meta.url)),false);
});

const json=data=>({ok:true,status:200,headers:{get:()=>null},json:async()=>data});
test('patch x: catalog search rows carry CoinGecko logos, cached, honest nulls',async()=>{
  const calls=[];
  const api=createApi({key:'dummy',fetchImpl:async url=>{
    calls.push(String(url));const u=new URL(url);
    assert.ok(u.pathname.endsWith('/rwas/markets'));
    const symbols=u.searchParams.get('symbols').split(',');
    return json(symbols.map(s=>({
      id:s,symbol:s,image:'https://coin-images.coingecko.com/coins/images/1/large/'+s+'.png',
      tokenized_market_data:{current_price:100}})));
  }});
  const r=await api.handle('/api/catalog',new URLSearchParams('q=etf&per_page=12'));
  assert.equal(r.statusCode,200);
  const body=JSON.parse(r.body);
  assert.equal(body.live,false);
  assert.ok(body.assets.length>0);
  for(const a of body.assets){
    assert.equal(a.summary,null,'logo never implies a price or score');
    assert.ok(a.rwa?.image?.startsWith('/api/img?u='),a.symbol+' logo proxied same-origin');
  }
  assert.equal(calls.length,2,'two batched calls, not per keystroke');
  const gone=JSON.parse((await api.handle('/api/catalog',new URLSearchParams('q=bros'))).body);
  assert.equal(gone.total,0,'no-logo token removed, not an initials row');
  assert.equal(calls.length,2,'second search served from the logo cache');
});

test('patch x: catalog logos fail soft to initials without retry storm',async()=>{
  let calls=0;
  const api=createApi({key:'dummy',fetchImpl:async()=>{calls++;throw new Error('down')}});
  const body=JSON.parse((await api.handle('/api/catalog',new URLSearchParams('q=nflx'))).body);
  assert.equal(body.assets[0].rwa,null);
  await api.handle('/api/catalog',new URLSearchParams('q=snap'));
  assert.equal(calls,2,'failure backs off, no per-search retry');
  const keyless=createApi({fetchImpl:async()=>{throw new Error('must not fetch')}});
  const kb=JSON.parse((await keyless.handle('/api/catalog',new URLSearchParams('q=nflx'))).body);
  assert.equal(kb.assets[0].rwa,null,'keyless stays zero-upstream initials');
});

test('patch x: REST only, no second data path in the tree',async()=>{
  const files=['public/app.js','public/styles.css','public/index.html','api-core.mjs',
    'ask-core.mjs','catalog.mjs','lib.mjs','server.mjs','README.md','DEPLOY.md',
    'netlify.toml','netlify/functions/api.mjs','package.json','.env.example'];
  for(const f of files)
    assert.ok(!/websocket|eventsource|live-relay|ws-client|clever|persistent host|server-sent|\/api\/live/i.test(read(f)),f);
  assert.equal(existsSync(new URL('../live-relay.mjs',import.meta.url)),false);
  assert.equal(existsSync(new URL('../ws-client.mjs',import.meta.url)),false);
  const api=createApi({key:'dummy',fetchImpl:async()=>{throw new Error('must not fetch')}});
  assert.equal(await api.handle('/api/live',new URLSearchParams('asset=tsla')),null,
    'removed route is not answered');
});
