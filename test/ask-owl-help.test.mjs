import test from 'node:test';
import assert from 'node:assert/strict';
import {matchAskQuery,agendaCoverage} from '../lib.mjs';

// New-user matrix for Owl. Written from the questions a first-time
// visitor actually asks (what is this, where do I start, what do the words
// mean, can I buy here, why is it empty), in casual/typo Indonesian and
// English plus the other 10 UI languages — not from the keyword lists.
// The guard block at the end is the point of the exercise: help must never
// swallow a data question, a named asset or a prediction ask.
const assets=[{id:'tsla',token:'TSLAx',symbol:'TSLA',name:'Tesla'},
  {id:'nvda',token:'NVDAx',symbol:'NVDA',name:'NVIDIA'},
  {id:'gld',token:'GLDx',symbol:'GLD',name:'SPDR Gold Shares'}];
const coins=[{id:'bitcoin',symbol:'BTC',name:'Bitcoin'},{id:'solana',symbol:'SOL',name:'Solana'}];
const m=q=>matchAskQuery(q,{assets,coins});

const HELP={
 start:[
  'Gimana cara pakek platform ini','gmn cara pakeknya','cara make ini gimana','gimana pakainya?',
  'bagaimana cara menggunakan aplikasi ini','caranya gimana','mulai dari mana','baru di sini nih',
  'saya pemula, bingung','tutorial dong','panduan','ajarin dong','ini gimana sih','gimana','gmn',
  'langkah-langkahnya apa','cara kerja platform ini','how do i use this','how to use this platform',
  'how does this work','where do i start','getting started','i am new here','beginner help','help',
  'im confused, show me how',
  '¿Cómo uso esta plataforma?','por dónde empiezo','soy nuevo',
  'como usar isso','por onde começo','sou novo aqui',
  'dùng cái này thế nào','bắt đầu từ đâu','hướng dẫn',
  '这个怎么用','怎么开始','我是新手',
  '使い方を教えて','始め方','初心者です',
  '어떻게 사용해요','어디서 시작해요','초보예요',
  'इसे कैसे इस्तेमाल करें','कहाँ से शुरू करूँ','मदद',
  'comment utiliser cette plateforme','par où commencer','je débute',
  'bu nasıl kullanılır','nereden başlarım','yeniyim',
  'ใช้ยังไง','เริ่มจากไหน','มือใหม่',
 ],
 what:[
  'apa ini','ini apa sih','TickerOwl itu apa','platform apa ini','aplikasi ini buat apa',
  'fungsinya apa','fiturnya apa aja','bisa ngapain aja di sini','what is this','what is TickerOwl',
  'what does this do','what are the features',
  '¿Qué es esto?','o que é isto','đây là gì','这是什么','これは何ですか','이게 뭐예요',
  'यह क्या है',"qu'est-ce que c'est",'bu ne','TickerOwl nedir','นี่คืออะไร',
 ],
 check:[
  'gimana cara cek token','cara cek coin gimana','gmn liat tesla','cara cari saham','di mana lihat token',
  'how do i check a token','how to find a coin','where can i see the tokens','cari token','token apa aja',
  '¿Cómo reviso un token?','como verificar um token','cách xem token','怎么查看代币','トークンの確認はどうやって',
  '토큰 어떻게 확인해요','टोकन कैसे देखें','comment voir un jeton','token nasıl kontrol edilir','เช็กโทเคนยังไง',
 ],
 'def-score':['arti lampu','lampu itu apa','owl score artinya apa','skor 6/7 maksudnya','jelasin lampunya',
  'what does the light mean','what is the owl score','¿Qué significa el semáforo?','信号灯是什么',
  'ライトの意味は','신호등이 뭐예요','ไฟคืออะไร','ışık nedir'],
 'def-pool':['apa itu pool','pool artinya apa','what is a pool','¿Qué es un pool?','资金池是什么','プールとは','풀이 뭐예요','पूल क्या है','พูลคืออะไร'],
 'def-gap':['gap itu apa','arti selisih','what does gap mean','差距是什么','差の意味','차이가 뭐예요'],
 'def-liq':['likuiditas itu apa','arti likuiditas','what is liquidity','¿Qué es la liquidez?','流动性是什么','流動性とは','유동성이 뭐예요','สภาพคล่องคืออะไร'],
 'def-candle':['candle itu apa','candle','apa itu candlestick','what is a candle','蜡烛图是什么','캔들이 뭐예요','แท่งเทียนคืออะไร'],
 'def-rsi':['rsi','macd','rsi itu apa','indikator artinya apa','what is rsi','指标是什么','지표가 뭐예요'],
 'def-fear':['fear and greed itu apa','arti fear & greed','what does fear and greed mean','恐惧指数是什么','공포 지수가 뭐예요'],
 'def-rwa':['rwa','rwa itu apa','token saham itu apa','what is a stock token','股票代币是什么','주식 토큰이 뭐예요','โทเคนหุ้นคืออะไร'],
 closed:['kalau bursa tutup gimana','kenapa bursa tutup','bursa tutup artinya apa','akhir pekan gimana',
  'jam bursa','bursa buka jam berapa','what if the market is closed','market hours','¿Qué pasa si el mercado está cerrado?',
  '收盘后怎么办','폐장하면 어떻게 돼요','ตลาดปิดแล้วทำไม'],
 simulator:['simulator','cara pakai simulator','simulasi ukuran gimana','how does the simulator work',
  'simulator tesla','¿Cómo uso el simulador?','模拟器怎么用','시뮬레이터 어떻게 써요'],
 watchpin:['cara tambah ke pantauan','gimana nambah watchlist','pin itu apa','alert ada ga','notifikasi gimana',
  'how do i add to my watchlist','is there a notification','¿Cómo agrego a favoritos?','关注列表怎么添加','알림 있어요','แจ้งเตือนมีไหม'],
 wallet:['wallet aman ga','cara cek wallet','read-only wallet','connect wallet perlu ga','alamat publik itu apa',
  'is the wallet check safe','seed phrase','private key','what is a seed phrase',
  'kunci pribadi','frasa pemulihan','apa itu kunci pribadi','apa itu frasa pemulihan',
  'kunci pribadinya apa','frasa pemulihannya','arti kunci pribadi','kunci pribadi saya',
  '¿La billetera es segura?','钱包安全吗','지갑 안전해요','กระเป๋าปลอดภัยไหม'],
 newsagenda:['di mana lihat berita','berita dan agenda di mana','cara lihat jadwal','where is the news',
  'where can i see the agenda','新闻在哪看','뉴스 어디서 봐요'],
 settings:['cara ganti bahasa','ganti mata uang ke rupiah','dark mode gimana','tema gelap','bahasa',
  'how do i change the language','change currency','where is dark mode','¿Cómo cambio el idioma?',
  '怎么换语言','언어 어떻게 바꿔요','เปลี่ยนภาษายังไง','dil nasıl değiştirilir'],
 source:['sumber datanya dari mana','data dari mana','seberapa sering update','realtime ga','kapan update terakhir',
  'where does the data come from','how often does it update','数据来源是什么','출처가 어디예요','kaynak ne'],
 trade:['bisa beli di sini ga','cara beli gimana','perlu login ga','harus daftar dulu?','gratis ga ini',
  'bayar ga','can i buy here','do i need an account','is it free','¿Puedo comprar aquí?','posso comprar aqui',
  '可以买吗','免费吗','買えますか','살 수 있어요','무료예요','खरीद सकते हैं','puis-je acheter ici',
  'satın alabilir miyim','ซื้อได้ไหม','ฟรีไหม'],
 risk:['risikonya apa','aman ga ini','bisa rugi ga','pasti untung ga','what are the risks','is this safe',
  '¿Cuál es el riesgo?','风险是什么','위험해요','ความเสี่ยงคืออะไร'],
 pricediff:['kenapa harga beda sama coingecko','harga kok beda','harganya tidak sama dengan bursa',
  'why is the price different','price differs from the exchange','¿Por qué el precio es diferente?',
  '价格为什么不同','가격이 왜 달라요','ราคาทำไมต่างจาก'],
 missing:['data tidak muncul','kok kosong','datanya mana','loading terus','error nih','data basi',
  'the data is not loading','why is it empty','no data','数据不显示','데이터가 없어요','ข้อมูลไม่แสดง'],
 notai:['kamu ai ya','ini ai bukan sih','are you ai','is this a chatbot','你是ai吗','ai인가요','เป็น ai หรือเปล่า'],
};

for(const [topic,queries] of Object.entries(HELP))
  test(`Owl new-user help: ${topic} (${queries.length} phrasings)`,()=>{
    for(const q of queries){
      const r=m(q);
      assert.deepEqual([r.kind,r.topic],['help',topic],`"${q}" -> ${r.kind}/${r.topic||''}`);
    }
  });

test('Owl help keeps the named asset for its button',()=>{
  assert.equal(m('gmn liat tesla').assetId,'tsla');
  assert.equal(m('simulator tesla').assetId,'tsla');
  assert.equal(m('kenapa harga tesla beda').assetId,'tsla');
});

test('Owl help never swallows data, assets or prediction asks',()=>{
  const guards=[
    ['tesla','asset'],['TSLAx','asset'],['gimana tesla','asset'],['harga tesla sekarang','asset'],
    ['nvda','asset'],['bitcoin','coin'],['harga BTC sekarang','coin'],['how is bitcoin','coin'],
    ['solana','coin'],['fear','fear'],['Fear & Greed sekarang?','fear'],['pool tipis','thin'],
    ['selisih pool','gap'],['pantauan saya','watch'],['berita solana','news'],['agenda','agenda'],
    ['jadwal fomc','agenda'],['emas','gold'],['kurs rupiah','fx'],['trending','trending'],
    ['drift setelah tutup','drift'],['semua token','breadth'],['bitcoin besok naik?','prediction'],
    ['should I buy Tesla?','prediction'],['prediksi tesla','prediction'],['target harga bitcoin','prediction'],
    ['xyzzy plugh','unknown'],['','unknown'],
    // Only the full secret phrases are wallet asks, not their lone words.
    ['kunci','unknown'],['frasa','unknown'],['pemulihan','unknown'],['kunci publik','unknown'],
  ];
  for(const [q,kind] of guards) assert.equal(m(q).kind,kind,`"${q}" -> ${m(q).kind}/${m(q).topic||''}`);
  assert.equal(m('berita solana').coinId,'solana');
  assert.equal(m('¿Cómo están los tokens?').kind,'breadth');
  assert.equal(m('Các token thế nào?').kind,'breadth');
});

// Answer harness: every help topic renders in every UI language with only
// real internal destinations. T strings are stubbed by key name here (their
// 12-language completeness is the i18n packs' job); ASK_HELP itself must be
// complete, and no answer may contain undefined or a dead view.
test('Owl help answers render in 12 languages with real buttons',async()=>{
  const {readFileSync}=await import('node:fs');
  const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  const code=src.slice(src.indexOf('const ASK_HELP={'),src.indexOf('let askLog=[];'));
  assert.ok(code.includes('function askHelpHTML'));
  const langs=['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th'];
  const keys=['startExtra','check','closed','sim','watchpin','newsagenda','settings','trade','pricediff','missing','notai'];
  let lang='en';
  const data={assets:[{id:'tsla',token:'TSLAx',summary:{}}],market:{open:false,closeTime:'16:00'}};
  const esc=v=>String(v??'').replace(/[&<>"]/g,'');
  const fill=(str,o)=>Object.entries(o).reduce((a,[k,v])=>a.replaceAll('{'+k+'}',v),str);
  const dep=name=>src.split('\n').find(l=>l.startsWith('const '+name));
  const deps=['LOCALES=','AGENDA_COVERAGE=','agendaCoverageNote=','LEARN_SOURCES_MORE='].map(dep);
  assert.ok(deps.every(Boolean),'coverage/sources dependencies found');
  const make=new Function('getLang','data','esc','fill','ICON','agendaCoverage',
    'const lang=undefined;'+(deps.join('\n')+'\n'+code).replace('ASK_HELP[lang]','ASK_HELP[getLang()]').replace('ASK_AI[lang]','ASK_AI[getLang()]').replaceAll('AGENDA_COVERAGE[lang]','AGENDA_COVERAGE[getLang()]').replaceAll('LOCALES[lang]','LOCALES[getLang()]').replaceAll('LEARN_SOURCES_MORE[lang]','LEARN_SOURCES_MORE[getLang()]')+';return {ASK_HELP,ASK_AI,askHelpHTML}');
  const {ASK_HELP,ASK_AI,askHelpHTML}=make(()=>lang,data,esc,fill,{arrowR:'<svg></svg>'},agendaCoverage);
  assert.deepEqual(Object.keys(ASK_HELP).sort(),[...langs].sort());
  for(const l of langs) for(const k of keys)
    assert.ok(ASK_HELP[l][k]?.length>30,`${l}.${k}`);
  const t=new Proxy({},{get:(_,k)=>k==='sessionWindow'?'09:30-{close}':String(k)});
  const views=['today','market','asset','coin','fx','list','news','watch','wallet','learn','ask'];
  let n=0;
  for(const l of langs){lang=l;
    for(const topic of Object.keys(HELP)){
      for(const assetId of [null,'tsla']){
        const html=askHelpHTML({kind:'help',topic,assetId},t,()=>'<div>asset</div>');n++;
        assert.ok(html.length>30&&!html.includes('undefined')&&!html.includes('NaN'),`${l} ${topic}: ${html}`);
        for(const v of html.matchAll(/data-ask-view="([^"]+)"/g)) assert.ok(views.includes(v[1]),`${l} ${topic} view ${v[1]}`);
        for(const v of html.matchAll(/data-list="([^"]+)"/g)) assert.equal(v[1],'fear');
      }}}
  assert.equal(n,12*Object.keys(HELP).length*2);
  lang='id';
  assert.match(askHelpHTML({topic:'simulator',assetId:'tsla'},t,()=>''),/data-ask-sim="tsla"/);
  assert.match(askHelpHTML({topic:'missing'},t,()=>''),/data-ask-refresh/);
  assert.doesNotMatch(askHelpHTML({topic:'check'},t,()=>''),/data-ask-crypto/);
  assert.match(askHelpHTML({topic:'notai'},t,()=>''),/Namanya Owl Assistant/);
  // Gate 7 dynamic labels: every language names Cloudflare only for a real
  // AI answer, and the intro never promises the model is up.
  assert.deepEqual(Object.keys(ASK_AI).sort(),[...langs].sort());
  for(const l of langs){for(const k of ['badge','label','loading','note','about']) assert.ok(ASK_AI[l][k]?.length>5,`${l}.${k}`);
    assert.match(ASK_AI[l].label,/Cloudflare/)}
  assert.ok(src.includes("fetch('/api/ask'"),'page is wired to the server endpoint');
  assert.ok(src.includes("['asset','thin','gap','drift','breadth'].includes(m.kind)"),'data kinds are named in the model routing');
});

test('Owl unicode layer keeps help and still finds data topics',async()=>{
  const {readFileSync}=await import('node:fs');
  const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  const code=src.slice(src.indexOf('const normalizeAskU='),src.indexOf('// New-user help answers'));
  const matchAskU=new Function('matchAskQuery',code+';return matchAskU')(matchAskQuery);
  const u=q=>matchAskU(q,{assets,coins});
  // "代币" alone is a breadth topic; inside a how-to it must stay help.
  assert.deepEqual([u('怎么查看代币').kind,u('怎么查看代币').topic],['help','check']);
  assert.deepEqual([u('Gimana cara pakek platform ini').kind,u('Gimana cara pakek platform ini').topic],['help','start']);
  assert.equal(u('比特币').kind,'coin');
  assert.equal(u('ビットコイン 明日').kind,'prediction');
  assert.equal(u('新闻').kind,'news');
  assert.equal(u('tesla').kind,'asset');
  assert.equal(u('fear').kind,'fear');
});

test('gate 17 app concepts answer, general questions still do not',()=>{
 const cases=[['RPC itu apa?','def-rpc'],['what is RPC?','def-rpc'],['rpc','def-rpc'],
  ['alamat token itu apa?','def-mint'],['what is a mint?','def-mint'],
  ['SEC itu apa?','def-sec'],['what is a filing?','def-sec'],
  ['Jupiter itu apa?','def-jupiter'],['acuan itu apa?','def-ref'],
  ['what is the reference price?','def-ref'],['slippage itu apa?','def-slip'],
  ['penerbit itu apa?','def-issuer'],['what is an ETF?','def-etf'],
  ['when does the US market open?','closed'],['jam bursa AS?','closed']];
 for(const [q,topic] of cases) assert.equal(m(q).topic,topic,q);
 for(const q of ['cuaca hari ini?','who won the football?']) assert.equal(m(q).kind,'unknown',q);
 assert.equal(m('harga Tesla besok?').kind,'prediction');
});

test('Gate 19 basic concepts are answered, not unknown',()=>{
  const cases=[['Apa itu saham','def-stock'],['Apa itu bursa','def-exchange'],
   ['what is a stock','def-stock'],['what is a stock exchange','def-exchange'],
   ['apa itu token','def-token'],['apa itu Solana','def-solana'],
   ['apa itu dividen','def-dividend'],['apa itu token saham','def-rwa'],
   ['apa itu ETF','def-etf'],['apa itu pool','def-pool'],['token apa aja','check']];
  for(const [q,topic] of cases){
    const m=matchAskQuery(q,{assets});
    assert.equal(m.kind,'help',q);assert.equal(m.topic,topic,q)}
});
