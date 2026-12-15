import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matchAskQuery} from '../lib.mjs';
import {createAsk} from '../ask-core.mjs';

// Gate20 Owl free (user 2026-12-14). Every question below is typed free
// text, never a chip label: chips are examples, so a concept question in
// the visitor's own words must reach a clear local topic (and, when the
// model really succeeds, the model), numbers stay server-only, and
// off-topic is refused briefly. Model calls here are stubs only — no
// network, and no live Cloudflare answer is claimed by this suite.
const assets=[{id:'tsla',token:'TSLAx',symbol:'TSLA',name:'Tesla'},
  {id:'spy',token:'SPYx',symbol:'SPY',name:'SPDR S&P 500 ETF'}];
const coins=[{id:'bitcoin',symbol:'BTC',name:'Bitcoin'},{id:'solana',symbol:'SOL',name:'Solana'}];
const m=q=>matchAskQuery(q,{assets,coins});

test('Owl free: concept questions in own words, ID and EN, never unknown',()=>{
  const cases=[
    ['Kenapa ETF bisa isinya banyak perusahaan?','def-etf'],
    ['ETF beda sama saham satuan gimana?','def-etf'],
    ['Kenapa ETF beda sama saham?','def-etf'],
    ['Saham itu kepemilikan perusahaan bukan sih?','def-stock'],
    ['Token saham itu beneran punya sahamnya?','def-rwa'],
    ['Kalau pool sepi kenapa harga gampang lompat?','def-pool'],
    ['Pool tipis itu bahayanya di mana?','def-pool'],
    ['Likuiditas kecil ngaruhnya apa ke harga?','def-liq'],
    ['Bursa AS libur, token tetap jalan?','closed'],
    ['Jam bursa AS kenapa penting buat token?','closed'],
    ['Dividen token saham gimana?','def-dividend'],
    ['Slippage pas swap gede kenapa naik?','def-slip'],
    ['Penerbit token tanggung jawabnya apa?','def-issuer'],
    ['harga pembanding itu dari mana?','def-ref'],
    ['Cara baca lampu kuning gimana?','def-score'],
    ['Fitur pantau buat apa?','watchpin'],
    ['Simulator itu ngitungnya dari mana?','simulator'],
    ['Agenda FOMC ngaruh apa ke token saham?','newsagenda'],
    ['Why can an ETF hold many companies?','def-etf'],
    ['If a pool is quiet why does the price jump?','def-pool'],
    ['Does a stock token really own the share?','def-rwa'],
    ['What happens to tokens on a US market holiday?','closed'],
    ['How do dividends work for stock tokens?','def-dividend'],
  ];
  for(const [q,topic] of cases)
    assert.deepEqual([m(q).kind,m(q).topic],['help',topic],`"${q}" -> ${m(q).kind}/${m(q).topic||''}`);
});

test('Owl free: cara beli saham / how to buy stocks is its own answer',()=>{
  for(const q of ['cara beli saham','gimana cara beli saham?','beli saham lewat mana?',
      'cara beli token saham','how do I buy stocks?','how to buy a stock',
      'where can I buy shares?','beli Tesla gimana?'])
    assert.deepEqual([m(q).kind,m(q).topic],['help','buystock'],q);
  assert.equal(m('beli Tesla gimana?').assetId,'tsla');
  // Here/login/free keep the trade card; advice is still a prediction ask.
  for(const q of ['bisa beli di sini ga','can I buy stock tokens here?','perlu login ga','gratis ga ini'])
    assert.equal(m(q).topic,'trade',q);
  assert.equal(m('should I buy Tesla?').kind,'prediction');
});

test('Owl free: data, prediction and off-topic guards still hold',()=>{
  const guards=[['Pool tipis','thin'],['Selisih pool','gap'],['TSLAx','asset'],
    ['Gimana Tesla sekarang?','asset'],['Token apa yang poolnya paling sepi?','thin'],
    ['semua token','breadth'],['Các token thế nào?','breadth'],['pantauan saya','watch'],
    ['agenda','agenda'],['jadwal fomc','agenda'],['Harga Tesla besok naik ga?','prediction'],
    ['Siapa presiden Indonesia?','unknown'],['Buatkan puisi cinta','unknown'],
    ['who won the football match yesterday?','unknown']];
  for(const [q,kind] of guards) assert.equal(m(q).kind,kind,`"${q}" -> ${m(q).kind}/${m(q).topic||''}`);
});

const ok=data=>({ok:true,status:200,headers:{get:()=>null},json:async()=>data});
test('Owl free stub: prompt answers concepts, numbers server-only, off-topic short',async()=>{
  const calls=[];
  const ask=createAsk({accountId:'dummy-account-id',token:'dummy-token',
    fetchImpl:async(url,options)=>{calls.push(JSON.parse(options.body));
      return ok({success:true,result:{response:'ETF adalah keranjang banyak saham dalam satu produk.'}})},
    contextProvider:async()=>({generatedAt:'2026-12-14T15:00:00Z',usMarketOpen:false,
      usMarket:{open:false,regularHours:'09:30–16:00 America/New_York'},
      app:{name:'Owl Assistant',checks:7},source:'TickerOwl server',selected:null,
      assets:[{token:'TSLAx',mainPoolPrice:251.2,owlScore:'5/7'}]})});
  for(const [question,language] of [['Kenapa ETF bisa isinya banyak perusahaan?','id'],
      ['cara beli saham','id'],['how do I buy stocks?','en'],
      ['Siapa presiden Indonesia?','id']]){
    const r=await ask(JSON.stringify({question,language,assetId:null}),{ip:'1.2.3.4'});
    assert.equal(r.statusCode,200,question);
    assert.equal(JSON.parse(r.body).ai,true);
  }
  assert.equal(calls.length,4);
  const system=calls[0].messages[0].content;
  for(const rule of ['You are Owl Assistant inside TickerOwl','only examples','IN SCOPE',
      'never say the loaded data does not show it','NUMBERS ONLY FROM DATA',
      'must appear in the DATA JSON','HOW TO BUY STOCKS','broker regulated',
      'not a share in a broker account','TickerOwl sells nothing','OUT OF SCOPE',
      'one short sentence','Never predict'])
    assert.ok(system.includes(rule),rule);
  assert.ok(!system.includes('Answer ONLY from the DATA'));
  assert.ok(calls[1].messages[1].content.includes('cara beli saham'));
  assert.ok(calls[0].messages[1].content.includes('251.2'));
  assert.ok(calls[0].messages[1].content.includes('09:30'));
});

test('Owl free client routing: free reaches model, chips and guards do not',async()=>{
  const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  const code=src.slice(src.indexOf('async function resolveAskAI'),src.indexOf('// Gate 9 (user 2026-12-13): the help'));
  assert.ok(code.includes("m.kind!=='help'"),code.slice(0,200));
  let fetched=0,reply='ai';
  const kinds={'kenapa etf':{kind:'help',topic:'def-etf'},
    'cara beli saham':{kind:'help',topic:'buystock'},
    'siapa presiden indonesia':{kind:'unknown'},xyz:{kind:'unknown'},
    tsla:{kind:'asset',assetId:'tsla'},besok:{kind:'prediction'},
    pantauan:{kind:'watch'},agenda:{kind:'agenda'}};
  const make=new Function('askMatchOf','data','fetch','view','renderAsk',
    code+';return resolveAskAI');
  const resolve=make(e=>kinds[e.q],{assets:[{id:'tsla'}]},
    async()=>{fetched++;return reply==='ai'
      ?{ok:true,json:async()=>({ai:true,provider:'Cloudflare Workers AI',answer:'Jawaban konsep.'})}
      :{ok:false,json:async()=>({error:'ai_unavailable',fallback:true})}},
    'ask',()=>{});
  const run=async entry=>{fetched=0;entry.aiState='pending';entry.aiLang='id';
    await resolve(entry);return [entry.aiState,fetched]};
  assert.deepEqual(await run({q:'kenapa etf'}),['ai',1]);          // free concept
  assert.deepEqual(await run({q:'cara beli saham'}),['ai',1]);     // free buystock
  assert.deepEqual(await run({q:'siapa presiden indonesia'}),['ai',1]); // free sentence: prompt refuses
  assert.deepEqual(await run({q:'tsla',intent:'asset',assetId:'tsla'}),['ai',1]); // data chip
  assert.deepEqual(await run({q:'kenapa etf',intent:'help:def-etf'}),['fallback',0]); // help chip stays local
  assert.deepEqual(await run({q:'xyz'}),['fallback',0]);           // bare ticker: catalog
  assert.deepEqual(await run({q:'besok'}),['fallback',0]);
  assert.deepEqual(await run({q:'pantauan'}),['fallback',0]);
  assert.deepEqual(await run({q:'agenda'}),['fallback',0]);
  reply='down';
  assert.deepEqual(await run({q:'cara beli saham'}),['fallback',1]); // 503: local, not AI
  // The AI label is bound to a real success; fallback keeps the data label.
  assert.ok(src.includes("const metaLabel=aiDone?askAi().label:t.askDataLabel;"));
  assert.ok(src.includes("d?.ai===true&&/Cloudflare/"));
});

test('Owl name and local buy answer in 12 languages, README included',()=>{
  const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  const code=src.slice(src.indexOf('const ASK_HELP={'),src.indexOf('let askLog=[];'));
  const langs=['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th'];
  let lang='id';
  const T=Object.fromEntries(langs.map(l=>[l,{}]));
  const data={assets:[{id:'tsla',token:'TSLAx',summary:{}}],market:{open:false,closeTime:'16:00'}};
  const esc=v=>String(v??'').replace(/[&<>"]/g,'');
  const fill=(str,o)=>Object.entries(o).reduce((a,[k,v])=>a.replaceAll('{'+k+'}',v),str);
  const make=new Function('getLang','data','esc','fill','ICON','T',
    'const lang=undefined;'+code.replaceAll('[lang]','[getLang()]')
    +';return {ASK_BUY,OWL_FREE,ASK_AI,askHelpHTML}');
  const {ASK_BUY,OWL_FREE,ASK_AI,askHelpHTML}=make(()=>lang,data,esc,fill,{arrowR:'<svg></svg>'},T);
  assert.deepEqual(Object.keys(ASK_BUY).sort(),[...langs].sort());
  assert.deepEqual(Object.keys(OWL_FREE).sort(),[...langs].sort());
  for(const l of langs){
    assert.equal(T[l].askTitle,'Owl Assistant',l);                 // nav/menu/footer/heading
    assert.ok(ASK_BUY[l].length>140&&ASK_BUY[l].includes('TickerOwl'),l);
    assert.ok(OWL_FREE[l].unknown.length>20&&OWL_FREE[l].note.length>20,l);
    assert.ok(OWL_FREE[l].subtitle.length>40&&ASK_AI[l].subtitle===OWL_FREE[l].subtitle,l);
    assert.match(ASK_AI[l].label,/Cloudflare/,l);
    assert.equal(OWL_FREE[l].badge,undefined,l);          // ask label removed, no replacement (user 2026-12-15)
    assert.equal(OWL_FREE[l].placeholder,undefined,l);    // no free-ask placeholder override
    assert.ok(OWL_FREE[l].unknown.includes('Owl Assistant')&&OWL_FREE[l].about.includes('Owl Assistant'),l);
    assert.ok(!/Owl AI|Owl Chat|Ask Owl|Owl Answers/.test(Object.values(OWL_FREE[l]).join(' ')),l);
  }
  assert.match(ASK_BUY.id,/broker yang teregulasi/);
  assert.match(ASK_BUY.id,/bukan saham di akun broker/);
  assert.match(ASK_BUY.id,/tidak menjual apa pun/);
  assert.match(ASK_BUY.en,/broker regulated in your own country/);
  assert.match(ASK_BUY.en,/not a share in a broker account/);
  assert.match(ASK_BUY.en,/sells nothing/);
  const t=new Proxy({},{get:(_,k)=>String(k)});
  lang='id'; assert.match(askHelpHTML({kind:'help',topic:'buystock',assetId:null},t,()=>''),/teregulasi/);
  lang='en'; assert.match(askHelpHTML({kind:'help',topic:'buystock',assetId:null},t,()=>''),/regulated/);
  const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8');
  assert.ok(!readme.includes('Owl AI'));
  assert.ok(!readme.includes('Owl Chat'));
  assert.ok(!readme.includes('Ask Owl')&&!readme.includes('Owl Answers'));
  const deploy=readFileSync(new URL('../DEPLOY.md',import.meta.url),'utf8');
  assert.ok(deploy.includes('Owl Assistant')&&!/Owl AI|Owl Chat|Ask Owl|Owl Answers/.test(deploy));
  assert.ok(readme.includes('no\nNetlify AI Gateway')||readme.includes('Netlify AI Gateway'));
  assert.ok(readme.includes('## Owl Assistant\n')&&readme.includes('not an AI claim'));
  assert.ok(readme.includes('only after a real model success'));
  assert.match(OWL_FREE.en.subtitle,/stock-token data and concepts.*open the relevant page.*source.*No buying or selling, predictions or advice.*not a general assistant/);
  assert.match(OWL_FREE.id.subtitle,/data dan konsep token saham.*membuka halaman terkait.*sumbernya.*Tanpa beli\/jual, prediksi, atau nasihat.*bukan asisten umum/);
  assert.ok(src.includes('<p class="ask-intro">${esc(askAi().subtitle)}</p>'));
  assert.ok(readme.includes('not a general assistant')&&readme.includes('does not buy or sell'));
});
