import test from 'node:test'; import assert from 'node:assert/strict';
import {marketStatus,summarizePools,sizePressure,summarizeVenues,summarizeChart,formatNewYorkEvent,plainDexName} from '../lib.mjs';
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
