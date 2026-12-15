import test from 'node:test';
import assert from 'node:assert/strict';
import {ASSETS,summarizeChart,summarizeCandles,upcomingAgenda,agendaView,matchingHeadline} from '../lib.mjs';
import {createApi} from '../api-core.mjs';
const json=(data,status=200)=>({ok:status<300,status,headers:{get:()=>null},json:async()=>data});

test('chart: sorted, de-duplicated, malformed volume stays null',()=>{
 const c=summarizeChart([[7000,70],[0,100],[1000,80],[2000,90],[3000,120],[4000,115],[5000,112],[6000,111],[6000,113]],
  [[0,'x'],[1000,5],[2000,null]]);
 assert.deepEqual(c.points.map(p=>p[0]),[0,1000,2000,3000,4000,5000,6000,7000]);
 assert.equal(c.points[0][2],null);assert.equal(c.points[2][2],null);assert.equal(c.points[1][2],5);
 assert.equal(c.lastPrice,70);assert.ok(c.from<c.to);assert.equal(c.high,120);
 assert.equal(summarizeChart([[0,1],[1,2]]),null);
 const many=Array.from({length:720},(_,i)=>[i*3600000,100+Math.sin(i)]);
 many[301]=[301*3600000,500];many[402]=[402*3600000,10];
 const d=summarizeChart(many);
 assert.equal(Math.max(...d.points.map(p=>p[1])),d.high);
 assert.equal(Math.min(...d.points.map(p=>p[1])),d.low);
});
test('candles: missing volume is null, never a throw or fake 0',()=>{
 const rows=Array.from({length:9},(_,i)=>[1700000000+i*60,10,11,9,10.5,i===3?'x':i===4?null:5]);
 const c=summarizeCandles(rows);
 assert.equal(c.candles.length,9);assert.equal(c.candles[3][5],null);assert.equal(c.candles[4][5],null);
 assert.equal(summarizeCandles(rows.slice(0,4)),null);
});
test('agenda: holiday stays on its day, empty ranges never selected',()=>{
 const dec25=new Date('2026-12-25T15:00:00Z'); // 10:00 New York
 const all=upcomingAgenda(dec25,300);
 assert.equal(all[0].kind,'holiday');assert.equal(all[0].date,'2026-12-25');assert.equal(all[0].today,true);
 const dec26=new Date('2026-12-26T15:00:00Z');
 const v=agendaView(upcomingAgenda(dec26,300),'month',dec26);
 assert.equal(v.selected,'all');assert.ok(v.events.length>0);
 assert.ok(!v.ranges.some(([k,n])=>k!=='all'&&n===0));
 // DST instants unchanged
 const y=upcomingAgenda(new Date('2027-01-01T00:00:00Z'),300);
 assert.equal(y.find(e=>e.date==='2027-01-13').at,'2027-01-13T13:30:00.000Z');
 assert.equal(y.find(e=>e.date==='2027-06-09').at,'2027-06-09T18:00:00.000Z');
 assert.equal(upcomingAgenda(new Date('2029-01-01T00:00:00Z'),300).length,0);
});
test('headlines: ordinary words never name a token',()=>{
 const A=id=>ASSETS.find(a=>a.id===id);
 for(const [id,t] of [['coin','Meme coin rallies as traders pile in'],['mstr','A new trading strategy for Bitcoin'],
  ['crcl','Inner circle of whales moves BTC'],['spy','Spy agencies warn on crypto'],['hood','Hood river miners expand'],
  ['tsla','Solana fees fall again']]) assert.equal(matchingHeadline(A(id),t),false,id+': '+t);
 for(const [id,t] of [['coin','Coinbase adds Solana stock tokens'],['coin','$COIN jumps after earnings'],
  ['mstr','MSTR buys more Bitcoin'],['mstr','MicroStrategy update'],['tsla','TSLAx volume rises'],
  ['tsla','Tesla shares tokenized'],['crcl','Circle Internet files'],['mcd',"McDonald's tests crypto payments"]])
  assert.equal(matchingHeadline(A(id),t),true,id+': '+t);
});
test('SEC: bad first date and row order cannot empty the card; amendments count',async()=>{
 let calls=0;
 const fetchImpl=async()=>{calls++;await new Promise(r=>setTimeout(r,10));
  return json({name:'Tesla, Inc.',filings:{recent:{
   form:['8-K','10-Q','8-K/A','4'],
   filingDate:['2026-99-99','2026-10-22','2026-12-01','2026-12-02'],
   accessionNumber:['1-26-1','1-26-2','1-26-3','1-26-4'],
   primaryDocument:['a.htm','b.htm','c.htm','d.htm']}}})};
 const api=createApi({key:'test',fetchImpl});
 const [r1,r2]=await Promise.all([api.handle('/api/company',new URLSearchParams({asset:'tsla'})),
  api.handle('/api/company',new URLSearchParams({asset:'tsla'}))]);
 assert.equal(calls,1); // coalesced
 const d=JSON.parse(r1.body);
 assert.deepEqual(d.filings.map(f=>f.form),['8-K/A','10-Q']);
 assert.equal(r2.statusCode,200);
 const bad=createApi({key:'test',fetchImpl:async()=>json({})});
 assert.equal((await bad.handle('/api/company',new URLSearchParams({asset:'tsla'}))).statusCode,502);
 const noCik=createApi({key:'test',fetchImpl:async()=>{throw new Error('no call expected')}});
 const e=JSON.parse((await noCik.handle('/api/company',new URLSearchParams({asset:'dram'}))).body);
 assert.deepEqual(e.filings,[]);assert.ok(e.fetchedAt);
});
test('news: future-dated rows are dropped, source and time kept',async()=>{
 const now=Date.now();
 const rows=[
  {title:'Solana stock tokens expand',url:'https://example.com/a',source_name:'Wire',posted_at:new Date(now-600000).toISOString(),related_coin_ids:['solana']},
  {title:'Solana news from tomorrow',url:'https://example.com/b',source_name:'Wire',posted_at:new Date(now+86400000).toISOString(),related_coin_ids:['solana']},
  {title:'http only',url:'http://example.com/c',source_name:'Wire',posted_at:new Date(now).toISOString()}];
 const api=createApi({key:'test',fetchImpl:async url=>json(String(url).includes('coin_id')?[]:rows)});
 const d=JSON.parse((await api.handle('/api/news',new URLSearchParams({lang:'en'}))).body);
 assert.equal(d.items.length,1);assert.equal(d.items[0].source,'Wire');assert.ok(d.items[0].postedAt);assert.ok(d.fetchedAt);
});
