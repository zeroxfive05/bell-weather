import test from 'node:test'; import assert from 'node:assert/strict';
import {marketStatus,summarizePools,sizePressure,lightSizeLimit,summarizeVenues,summarizeChart,formatNewYorkEvent,plainDexName} from '../lib.mjs';
test('regular US hours',()=>{assert.equal(marketStatus(new Date('2026-12-14T15:00:00Z')).open,true);assert.equal(marketStatus(new Date('2026-12-12T15:00:00Z')).open,false)});
test('scheduled NYSE holiday and early close',()=>{
 const holiday=marketStatus(new Date('2026-12-25T15:00:00Z'));
 assert.equal(holiday.holiday,true);assert.equal(holiday.open,false);
 assert.equal(marketStatus(new Date('2026-12-24T17:30:00Z')).open,true); // 12:30 ET
 const early=marketStatus(new Date('2026-12-24T18:30:00Z')); // 13:30 ET
 assert.equal(early.earlyClose,true);assert.equal(early.open,false);assert.equal(early.closeTime,'13:00');
 assert.equal(marketStatus(new Date('2027-12-31T15:00:00Z')).open,true);
 assert.equal(marketStatus(new Date('2029-01-02T15:00:00Z')).holidaysIncluded,false);
});
test('weighted verdict uses real pool fields',()=>{const s=summarizePools([{price:100,reserve:1000000,volume24h:5},{price:101,reserve:100000,volume24h:2}],null,{open:true});assert.ok(s.weightedPrice>100&&s.weightedPrice<100.2);assert.equal(s.main.reserve,1000000)});
test('size pressure increases',()=>assert.ok(sizePressure(1000,100000)>sizePressure(100,100000)));
test('venue median drops anomalies, stale rows and broken pairs',()=>{
 const t=(usd,extra={})=>({converted_last:{usd},converted_volume:{usd:10},bid_ask_spread_percentage:.2,...extra});
 const v=summarizeVenues([t(99),t(100),t(101),t(500),t(100,{is_anomaly:true}),t(100,{is_stale:true})],100);
 assert.equal(v.venues,3);assert.equal(v.venuesTotal,6);assert.equal(v.medianPrice,100);
});
test('30-day chart range position is descriptive math',()=>{
 const c=summarizeChart([[0,100],[1,80],[2,90],[3,120],[4,115],[5,112],[6,111],[7,110]]);
 assert.equal(c.low30d,80);assert.equal(c.high30d,120);assert.equal(c.rangePositionPct,75);
 assert.ok(Math.abs(c.change30dPct-10)<1e-9);
});
test('seven checks sum to the score; best pool and counts are honest',()=>{
 const s=summarizePools([{price:100,reserve:1000000,volume24h:5},{price:99,reserve:200000,volume24h:2},{price:102,reserve:500}],100,{open:false});
 assert.equal(s.checks.length,7);assert.equal(s.checks.filter(c=>c.pass).length,s.points);
 assert.equal(s.bestPool.price,99);assert.equal(s.bestVsMainUsd,1);assert.equal(s.poolRangeUsd,1);
 assert.equal(s.poolsIndexed,3);assert.equal(s.poolsEligible,2);assert.equal(s.afterHours.premiumPct,0);
});
test('countdown skips weekend, holiday and respects early close',()=>{
 // Sat 2026-12-12 UTC -> next open Mon 2026-12-14 09:30 ET = 14:30Z
 assert.equal(marketStatus(new Date('2026-12-12T12:00:00Z')).nextEvent.at,'2026-12-14T14:30:00.000Z');
 // 2026-12-24 10:00 ET, early close 13:00 ET = 18:00Z
 const e=marketStatus(new Date('2026-12-24T15:00:00Z')).nextEvent;
 assert.equal(e.kind,'close');assert.equal(e.at,'2026-12-24T18:00:00.000Z');
 // Christmas Day -> Mon 2026-12-28 open
 assert.equal(marketStatus(new Date('2026-12-25T15:00:00Z')).nextEvent.at,'2026-12-28T14:30:00.000Z');
});

test('event times render in New York time with ET, across DST',()=>{
 // The audit bug: 14:30Z rendered as "02:30 PM" in a UTC browser.
 assert.equal(formatNewYorkEvent('2026-12-14T14:30:00.000Z'),'Mon 09:30 AM ET');
 assert.equal(formatNewYorkEvent('2026-12-24T18:00:00.000Z'),'Thu 01:00 PM ET'); // early close
 // DST starts 2026-03-08: Monday open is 13:30Z, still 09:30 in New York.
 const spring=marketStatus(new Date('2026-03-07T17:00:00Z')).nextEvent;
 assert.equal(spring.at,'2026-03-09T13:30:00.000Z');
 assert.equal(formatNewYorkEvent(spring.at),'Mon 09:30 AM ET');
 // DST ends 2026-11-01: Monday open is back to 14:30Z.
 const fall=marketStatus(new Date('2026-10-31T16:00:00Z')).nextEvent;
 assert.equal(fall.at,'2026-11-02T14:30:00.000Z');
 assert.equal(formatNewYorkEvent(fall.at),'Mon 09:30 AM ET');
 // Summer close 16:00 ET = 20:00Z.
 assert.equal(formatNewYorkEvent('2026-07-13T20:00:00.000Z'),'Mon 04:00 PM ET');
});
test('DEX names lose mechanism jargon',()=>{
 assert.equal(plainDexName('Raydium (CLMM)'),'Raydium');
 assert.equal(plainDexName('Orca'),'Orca');
 assert.equal(plainDexName('Meteora DLMM'),'Meteora');
});
test('closed US market caps the score at 6 of 7',()=>{
 const perfect=summarizePools([{price:100,reserve:1000000,volume24h:5}],100,{open:false});
 assert.equal(perfect.points,6);
 assert.equal(perfect.checks.find(c=>c.id==='market_open_check').pass,false);
});
import {parseCustomAmount} from '../lib.mjs';
test('custom amount has no product cap and honours locale',()=>{
 assert.equal(parseCustomAmount('2000000','en-US'),2000000);
 assert.equal(parseCustomAmount('100000000','en-US'),100000000);
 assert.equal(parseCustomAmount('20.00000','id-ID'),2000000);
 assert.equal(parseCustomAmount('2.000.000,50','id-ID'),2000000.5);
 assert.equal(parseCustomAmount('2,000,000.50','en-US'),2000000.5);
 assert.equal(parseCustomAmount('$ 37.500','id-ID'),37500);
 assert.equal(parseCustomAmount('0,01','id-ID'),0.01);
 assert.equal(parseCustomAmount(String(Number.MAX_SAFE_INTEGER),'en-US'),Number.MAX_SAFE_INTEGER);
 for(const bad of ['', ' ', '0','-5','abc','Infinity','1e999','999999999999999999999999','1..2','1,2,3']) assert.equal(parseCustomAmount(bad,'en-US'),null,bad);
 const p=sizePressure(100000000,1000000);assert.ok(p>99&&p<100);
});
import {geckoTerminalPoolUrl} from '../lib.mjs';
test('pool links use official GeckoTerminal format only for valid addresses',()=>{
 assert.equal(geckoTerminalPoolUrl('5DGhcY7QKci7BhpAqboHYT3weVPcyNAwUVN8JYCL8viT'),'https://www.geckoterminal.com/solana/pools/5DGhcY7QKci7BhpAqboHYT3weVPcyNAwUVN8JYCL8viT');
 for(const bad of ['',null,'tsla0','https://evil.example/x','0'.repeat(40)])assert.equal(geckoTerminalPoolUrl(bad),null);
});
import {DAILY_GAP_MS,dailyAssetIds,makeDailySnapshot,validDailySnapshot,compareDailySnapshot} from '../lib.mjs';
test('daily check needs four hours, defaults empty watchlist, compares verdict score price',()=>{
 const assets=[
  {id:'tsla',symbol:'TSLA',summary:{verdict:'calm',points:6,main:{price:110}}},
  {id:'nvda',symbol:'NVDA',summary:{verdict:'careful',points:4,main:{price:90}}},
  {id:'spy',symbol:'SPY',summary:{verdict:'calm',points:6,main:{price:680}}},
  {id:'meta',symbol:'META',summary:{verdict:'wait',points:2,main:{price:700}}}];
 assert.deepEqual(dailyAssetIds([],assets),['tsla','nvda','spy']);
 assert.deepEqual(dailyAssetIds(['meta','meta','nope'],assets),['meta']);
 const old={version:1,at:1000,assets:{tsla:{verdict:'careful',points:4,price:100},nvda:{verdict:'careful',points:5,price:100},spy:{verdict:'calm',points:6,price:680}}};
 assert.equal(compareDailySnapshot(old,assets,dailyAssetIds([],assets),1000+DAILY_GAP_MS-1).state,'tooSoon');
 const cmp=compareDailySnapshot(old,assets,dailyAssetIds([],assets),1000+DAILY_GAP_MS);
 assert.equal(cmp.state,'ready');assert.equal(cmp.rows.length,3);
 assert.deepEqual([cmp.rows[0].verdictChanged,cmp.rows[0].pointsDelta,cmp.rows[0].pricePct],[true,2,10]);
 assert.equal(cmp.rows[1].pricePct,-10);
 const snap=makeDailySnapshot(assets,5000);
 assert.equal(snap.assets.meta.price,700);assert.equal(validDailySnapshot(snap).at,5000);
 assert.equal(validDailySnapshot({version:1,at:1,assets:{tsla:{verdict:'moon',points:9,price:-1}}}),null);
 assert.equal(compareDailySnapshot(null,assets,['tsla'],5000).state,'first');
});
import {formatCurrencyInput,formatCountdown} from '../lib.mjs';
test('simulator input has no float-noise decimals per currency',()=>{
 assert.equal(formatCurrencyInput(1665000.0000000002,'IDR','id-ID'),'1.665.000');
 assert.equal(formatCurrencyInput(1664999.6,'IDR','id-ID'),'1.665.000');
 assert.equal(formatCurrencyInput(15500.4,'JPY','en-US'),'15,500');
 assert.equal(formatCurrencyInput(2630000.9,'VND','vi-VN'),'2.630.001');
 assert.equal(formatCurrencyInput(92.00000001,'EUR','en-US'),'92');
 assert.equal(formatCurrencyInput(1234.5678,'USD','en-US'),'1,234.57');
 assert.equal(formatCurrencyInput(0.12345678,'USD','en-US'),'0.12345678');
 assert.equal(formatCurrencyInput(0.5,'SOL','en-US'),'0.5');
 assert.equal(formatCurrencyInput(NaN,'IDR','id-ID'),'');
});
test('countdown units are localized in five languages',()=>{
 assert.equal(formatCountdown(2*1440+3*60+4,'en'),'2d 3h 4m');
 assert.equal(formatCountdown(2*1440+3*60+4,'id'),'2 hari 3 jam 4 mnt');
 assert.equal(formatCountdown(2*1440+3*60+4,'es'),'2d 3h 4 min');
 assert.equal(formatCountdown(2*1440+3*60+4,'pt'),'2d 3h 4 min');
 assert.equal(formatCountdown(2*1440+3*60+4,'vi'),'2 ngày 3 giờ 4 phút');
 assert.equal(formatCountdown(0,'id'),'0 mnt');
 assert.equal(formatCountdown(60,'vi'),'1 giờ');
 assert.equal(formatCountdown(null,'en'),'');
});
import {validSolanaAddress,exitEstimate,ASSETS} from '../lib.mjs';
import {createApi} from '../api-core.mjs';
test('wallet address must be base58 32 bytes; exit math is one-pool honest',()=>{
 assert.equal(validSolanaAddress(ASSETS[0].mint),ASSETS[0].mint);
 assert.equal(validSolanaAddress('1'.repeat(32)),'1'.repeat(32));
 for(const bad of ['',null,'hello','0'.repeat(40),'z'.repeat(44),ASSETS[0].mint+'x'])assert.equal(validSolanaAddress(bad),null,String(bad));
 const e=exitEstimate(10,100,100000); // paper 1000, quote side 50000
 assert.equal(e.paper,1000);assert.ok(Math.abs(e.rough-50000*1000/51000)<1e-9);
 assert.ok(e.haircutPct>1.9&&e.haircutPct<2);assert.equal(exitEstimate(0,100,1),null);
});
test('wallet endpoint is read-only, filters to curated mints, no-store',async()=>{
 const calls=[];
 const fetchImpl=async(url,opts)=>{calls.push([url,JSON.parse(opts.body)]);
  const prog=JSON.parse(opts.body).params[1].programId;
  const rows=prog.startsWith('Tokenz')?[
   {account:{data:{parsed:{info:{mint:ASSETS[0].mint,tokenAmount:{uiAmount:2.5,amount:'2500000',decimals:6}}}}}},
   {account:{data:{parsed:{info:{mint:ASSETS[1].mint,tokenAmount:{uiAmount:null,amount:'3000000',decimals:6}}}}}},
   {account:{data:{parsed:{info:{mint:'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',tokenAmount:{uiAmount:999}}}}}}]:[];
  return {ok:true,status:200,headers:{get:()=>null},json:async()=>({result:{value:rows}})};};
 const api=createApi({fetchImpl});
 const r=await api.handle('/api/wallet',new URLSearchParams({address:ASSETS[2].mint}));
 assert.equal(r.statusCode,200);assert.equal(r.headers['cache-control'],'no-store');
 assert.deepEqual(JSON.parse(r.body).holdings,{tsla:2.5,aapl:3});
 assert.equal(calls.length,2);assert.ok(calls.every(c=>c[1].method==='getTokenAccountsByOwner'));
 assert.equal((await api.handle('/api/wallet',new URLSearchParams({address:'nope'}))).statusCode,400);
 const down=createApi({fetchImpl:async()=>({ok:false,status:503,headers:{get:()=>null},json:async()=>({})})});
 assert.equal((await down.handle('/api/wallet',new URLSearchParams({address:ASSETS[2].mint}))).statusCode,502);
});

test('currency input keeps BTC/XAU digits and SATS/VND whole',()=>{
 assert.equal(formatCurrencyInput(0.00123456,'BTC','en-US'),'0.00123456');
 assert.equal(formatCurrencyInput(0.0875,'XAU','en-US'),'0.0875');
 assert.equal(formatCurrencyInput(461538.4,'SATS','en-US'),'461,538');
 assert.equal(formatCurrencyInput(2630000.9,'VND','en-US'),'2,630,001');
 assert.equal(formatCurrencyInput(138000.6,'KRW','en-US'),'138,001');
});

import {upcomingAgenda} from '../lib.mjs';
test('agenda: official dates, DST-safe ET conversion, tentative FOMC',()=>{
 // Winter (EST, UTC-5): NFP 2027-01-08 08:30 ET = 13:30Z
 const winter=upcomingAgenda(new Date('2026-12-12T09:00:00Z'),10);
 const nfp=winter.find(e=>e.kind==='nfp');
 assert.equal(nfp.date,'2027-01-08');assert.equal(nfp.at,'2027-01-08T13:30:00.000Z');
 const early=winter.find(e=>e.kind==='early');
 assert.equal(early.date,'2026-12-24');assert.equal(early.at,'2026-12-24T18:00:00.000Z');
 // Summer (EDT, UTC-4): CPI 2027-06-10 08:30 ET = 12:30Z; FOMC 14:00 = 18:00Z
 const summer=upcomingAgenda(new Date('2027-06-01T00:00:00Z'),10);
 assert.equal(summer.find(e=>e.kind==='cpi').at,'2027-06-10T12:30:00.000Z');
 const fomc=summer.find(e=>e.kind==='fomc');
 assert.equal(fomc.date,'2027-06-09');assert.equal(fomc.at,'2027-06-09T18:00:00.000Z');
 assert.equal(fomc.tentative,true);
 // No October 2027 FOMC decision (strategy meeting), sorted, future only
 const all=upcomingAgenda(new Date('2026-12-12T00:00:00Z'),100);
 assert.ok(!all.some(e=>e.kind==='fomc'&&e.date.startsWith('2027-10')));
 assert.ok(all.every((e,i)=>i===0||all[i-1].at<=e.at));
});

import {sinceLastCloseDrift,lastSessionClose,poolGapPer1000} from '../lib.mjs';
test('SLVx is monitored very thin with an honest light; empty pools have none',()=>{
  assert.equal(ASSETS.length,20);assert.ok(ASSETS.find(a=>a.id==='slv'));
  assert.ok(!ASSETS.find(a=>['btc','vti','tqqq'].includes(a.id)));
  const s=summarizePools([{price:42.31,reserve:3078,volume24h:0},{price:54.06,reserve:2740,volume24h:0},{price:39.76,reserve:1410,volume24h:13}],39.59,{open:false});
  assert.equal(s.veryThin,true);assert.equal(s.points,0);assert.equal(s.verdict,'wait');
  assert.equal(summarizePools([{price:100,reserve:0,volume24h:0}],100,{open:false}),null);
  assert.ok(Math.abs(poolGapPer1000(s)-1000*(54.06-39.76)/39.76)<1e-9);
});
test('since-last-close drift needs a real point near the scheduled close',()=>{
  const sat=new Date('2026-12-12T15:00:00Z');
  assert.equal(lastSessionClose(sat).toISOString(),'2026-12-11T21:00:00.000Z');
  const pts=[[Date.parse('2026-12-11T20:00:00Z'),100],[Date.parse('2026-12-12T14:00:00Z'),102]];
  assert.equal(sinceLastCloseDrift(pts,sat).driftPct,2);
  assert.equal(sinceLastCloseDrift([[Date.parse('2026-12-10T20:00:00Z'),100],[Date.parse('2026-12-12T14:00:00Z'),102]],sat),null);
  assert.equal(sinceLastCloseDrift(pts,new Date('2026-12-14T15:00:00Z')),null); // open
  assert.ok(upcomingAgenda(new Date('2026-12-23T12:00:00Z'),6).some(e=>e.inMinutes<=2880));
});

test('analysis indicators are honest on sparse data',async()=>{
  const {ema,rsi,macd,bollinger,vwap}=await import('../lib.mjs');
  assert.deepEqual(ema([1,2],12),[null,null]);
  assert.equal(rsi(Array.from({length:30},(_,i)=>100+i)).at(-1),100);
  assert.equal(macd([1,2,3]).line.filter(v=>v!=null).length,0);
  assert.ok(bollinger(Array.from({length:30},(_,i)=>100+Math.sin(i))).upper.at(-1)>100);
  assert.equal(vwap([[0,1,2,1,2,0]])[0],null);
});

test('display prices: two decimals at or above one, significant below',async()=>{
  const {formatDisplayAmount}=await import('../lib.mjs');
  // The user's 21:01 screenshot column, one rule now:
  assert.equal(formatDisplayAmount(45.2641,'en-US'),'45.26');
  assert.equal(formatDisplayAmount(127.89,'en-US'),'127.89');
  assert.equal(formatDisplayAmount(271.7,'en-US'),'271.70');
  assert.equal(formatDisplayAmount(712.36,'en-US'),'712.36');
  assert.equal(formatDisplayAmount(1,'en-US'),'1.00');
  assert.equal(formatDisplayAmount(0,'en-US'),'0.00');
  assert.equal(formatDisplayAmount(47796,'en-US'),'47,796.00');
  assert.equal(formatDisplayAmount(0.04760294,'en-US'),'0.04760');
  assert.equal(formatDisplayAmount(0.99975,'en-US'),'0.9998');
  assert.equal(formatDisplayAmount(0.00002094,'en-US'),'0.00002094');
  assert.equal(formatDisplayAmount(-45.2641,'en-US'),'-45.26');
  assert.equal(formatDisplayAmount(461538.4,'en-US'),'461,538'); // SATS whole
  assert.equal(formatDisplayAmount(1000,'en-US',0),'1,000');
  assert.equal(formatDisplayAmount(45.2641,'id-ID'),'45,26');
  assert.equal(formatDisplayAmount(NaN,'en-US'),'');
});

test('Ask Owl matches real assets and topics, never predicts or invents',async()=>{
  const {matchAskQuery}=await import('../lib.mjs');
  const assets=[{id:'tsla',token:'TSLAx',symbol:'TSLA',name:'Tesla'},
    {id:'coin',token:'COINx',symbol:'COIN',name:'Coinbase'},{id:'gld',token:'GLDx',symbol:'GLD',name:'SPDR Gold Shares'}];
  const coins=[{id:'bitcoin',symbol:'BTC',name:'Bitcoin'},{id:'solana',symbol:'SOL',name:'Solana'}];
  const m=q=>matchAskQuery(q,{assets,coins});
  assert.equal(m('bitcoin').kind,'coin');assert.equal(m('harga BTC sekarang').coinId,'bitcoin');
  assert.equal(m('tesla').assetId,'tsla');assert.equal(m('TSLAx').kind,'asset');
  assert.equal(m('pool tipis').kind,'thin');assert.equal(m('Which pool is thinnest?').kind,'thin');
  assert.equal(m('fear').kind,'fear');assert.equal(m('Fear & Greed sekarang?').kind,'fear');
  assert.equal(m('emas').kind,'gold');assert.equal(m('agenda').kind,'agenda');
  assert.deepEqual([m('berita solana').kind,m('berita solana').coinId],['news','solana']);
  assert.equal(m('kurs rupiah').kind,'fx');assert.equal(m('pantauan saya').kind,'watch');
  assert.equal(m('trending').kind,'trending');assert.equal(m('selisih pool').kind,'gap');
  assert.equal(m('bitcoin besok naik?').kind,'prediction');
  assert.equal(m('should I buy Tesla?').kind,'prediction');
  assert.equal(m('xyzzy plugh').kind,'unknown');assert.equal(m('').kind,'unknown');
  assert.equal(m('¿Cómo están los tokens?').kind,'breadth');
  assert.equal(m('Các token thế nào?').kind,'breadth');
});

test('wallet values raw tokens, not the Scaled UI display balance',async()=>{
 // On-chain shape probed 2026-12-13: MCDx effective multiplier 1.0261, so
 // 10 raw tokens (8 decimals) read as a 10.2614 uiAmount. Pool prices are
 // per raw token; holdings must stay 10 or the value is 2.61% too high.
 const mcd=ASSETS.find(a=>a.id==='mcd');
 const fetchImpl=async(url,opts)=>{
  const prog=JSON.parse(opts.body).params[1].programId;
  const rows=prog.startsWith('Tokenz')?[
   {account:{data:{parsed:{info:{mint:mcd.mint,tokenAmount:{amount:'1000000000',decimals:8,uiAmount:10.261358586171303,uiAmountString:'10.26135859'}}}}}},
   {account:{data:{parsed:{info:{mint:ASSETS[0].mint,tokenAmount:{amount:'250000000',decimals:8,uiAmount:2.5}}}}}}]:[];
  return {ok:true,status:200,headers:{get:()=>null},json:async()=>({result:{value:rows}})};};
 const d=JSON.parse((await createApi({fetchImpl}).handle('/api/wallet',
   new URLSearchParams({address:ASSETS[2].mint}))).body);
 assert.deepEqual(d.holdings,{mcd:10,tsla:2.5});
 assert.equal(d.scaledHoldings.mcd,10.261358586171303);
 assert.ok(Math.abs(d.multipliers.mcd-1.0261358586171303)<1e-12);
 assert.equal(d.multipliers.tsla,1);
});

test('light size limit is the exact inverse of size pressure at 0.5%',()=>{
 assert.ok(Math.abs(sizePressure(lightSizeLimit(398000),398000)-0.5)<1e-12);
 assert.equal(lightSizeLimit(398000),1000);
 assert.ok(Math.abs(lightSizeLimit(3000)-7.537688442211055)<1e-12); // thin pool: dollars, not $0
 for(const bad of [0,-5,null,undefined,NaN]) assert.equal(lightSizeLimit(bad),null);
 assert.equal(lightSizeLimit(1000,0),null); assert.equal(lightSizeLimit(1000,100),null);
});
