import test from 'node:test'; import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {summarizePools} from '../lib.mjs';

// B340/B342 (2026-12-15): the browser live block from public/app.js run
// as-is (not a copy of its logic) with a fake clock, timers and
// EventSource. A reading applyLive rejected must never be the one
// replayed after a REST check replaces the asset, and a live paint owed
// while the user is typing must be deferred, never dropped.
const NOW=Date.parse('2026-12-15T01:00:00Z');
const iso=ms=>new Date(ms).toISOString();
const pools=()=>[{address:'pool-main',price:40,reserve:900000,volume24h:1000},
 {address:'pool-2',price:39.96,reserve:300000,volume24h:500}];
const asset=()=>({id:'tsla',summary:summarizePools(pools(),40,{open:true}),
 rwa:{price:40,lastUpdated:iso(NOW-90000)},fetchedAt:iso(NOW),
 freshness:{poolsFetchedAt:iso(NOW)}});
const top=(price,atMs,extra={})=>({kind:'top',asset:'tsla',price,reserve:910000,
 pool:'pool-main',at:iso(NOW+atMs),...extra});

function loadLive(){
 const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const start=src.indexOf('let liveState=null');
 const end=src.indexOf("document.addEventListener('visibilitychange'",start);
 assert.ok(start>=0&&end>start,'live block markers in app.js');
 const env={now:NOW,busy:false,renders:0,timers:new Map(),sources:[],
  data:{assets:[asset()],market:{open:true}}};
 let seq=0;
 const setTimeoutFake=(fn,ms)=>{const id=++seq;
  env.timers.set(id,{at:env.now+ms,fn});return id};
 env.advance=ms=>{const target=env.now+ms;
  for(;;){const due=[...env.timers].filter(([,t])=>t.at<=target)
     .sort((a,b)=>a[1].at-b[1].at)[0];
   if(!due)break;
   env.timers.delete(due[0]);env.now=due[1].at;due[1].fn()}
  env.now=target};
 class FakeDate extends Date{static now(){return env.now}}
 class FakeEventSource{constructor(url){this.url=url;env.sources.push(this)}
  close(){this.closed=true}}
 // The live paint captures and restores keyboard focus (a11y
 // 2026-12-15), so the real captureFocus rides along and render()
 // simulates the DOM replacement that used to drop focus to BODY.
 // QA-J C079/C117 moved the restore into restoreFocus() right after
 // captureFocus(), so both helpers are extracted, and the fake node
 // carries an on-screen rect for restoreFocus's viewport check.
 const cfStart=src.indexOf('function captureFocus()');
 const cfEnd=src.indexOf('\nfunction userBusy()',cfStart);
 assert.ok(cfStart>=0&&cfEnd>cfStart,'captureFocus/restoreFocus in app.js');
 const cf=src.slice(cfStart,cfEnd);
 assert.ok(cf.includes('function restoreFocus('),'restoreFocus rides along');
 const doc={visibilityState:'visible',body:{id:''},
  activeElement:{id:'watch',hasAttribute:()=>false},
  querySelector:sel=>sel==='#watch'?{id:'watch',hasAttribute:()=>false,
   getBoundingClientRect:()=>({top:100,bottom:140,left:10,right:110,width:100,height:40}),
   scrollIntoView(){env.focusScrolls=(env.focusScrolls||0)+1},
   focus(){doc.activeElement=this}}:null};
 env.doc=doc;
 const live=new Function('data','view','summarizePools','EventSource','document',
   'userBusy','render','scrollTo','scrollY','setTimeout','clearTimeout','Date','CSS',
   'innerHeight','innerWidth',
   cf+src.slice(start,end)+
   ';return {applyLive,replayLive,ensureLive,stopLive,liveLast}')(
  env.data,'asset',summarizePools,FakeEventSource,doc,
  ()=>env.busy,()=>{env.renders++;doc.activeElement=doc.body},()=>{},0,setTimeoutFake,
  id=>env.timers.delete(id),FakeDate,{escape:x=>x},844,390);
 live.ensureLive('tsla');
 env.push=r=>env.sources.at(-1).onmessage({data:JSON.stringify(r)});
 env.rest=()=>{env.data.assets[0]=asset();live.replayLive('tsla')};
 return {env,live};
}

test('B340: rejected top/ref/pool readings never replay after REST',()=>{
 const {env}=loadLive();
 env.push(top(41,10000));
 env.push({kind:'ref',asset:'tsla',price:40.5,at:iso(NOW+12000)});
 env.push({kind:'pool',asset:'tsla',price:40.8,pool:'pool-2',at:iso(NOW+13000)});
 // Every one of these is rejected on screen: another token, an unknown
 // pool, a reading going backwards, another comparison, a backwards pool.
 // (The ref above was rejected too: pools only, see the C1 test below.)
 env.push(top(45,20000,{asset:'nvda'}));
 env.push(top(46,30000,{pool:'pool-unknown'}));
 env.push(top(47,5000));
 env.push({kind:'ref',asset:'tsla',price:39.5,at:iso(NOW+11000)});
 env.push({kind:'pool',asset:'tsla',price:38,pool:'pool-2',at:iso(NOW+6000)});
 assert.equal(env.data.assets[0].summary.main.price,41,'screen state untouched');
 // REST replaces the asset (its live history goes with it) and replays
 // the stored readings: only the validated ones may come back.
 env.rest();
 const a=env.data.assets[0];
 assert.equal(a.summary.main.price,41,'valid top wins over REST, backwards $47 never replays');
 assert.equal(a.summary.main.reserve,910000);
 assert.equal(a.liveRef,undefined,'no streamed comparison ever replays');
 assert.equal(a.summary.referencePrice,40,'the REST RWA reference still scores');
 assert.equal(a.summary.pools.find(p=>p.address==='pool-2').price,40.8,
  'backwards pool reading never replays');
});

test('B340: a rejected last reading does not erase the valid one',()=>{
 for(const bad of [top(46,30000,{pool:'pool-unknown'}), // unknown pool
                   top(100,30000),                       // broken, not a price
                   top(47,5000)]){                       // backwards
  const {env}=loadLive();
  env.push(top(41,10000)); env.push(bad); env.rest();
  assert.equal(env.data.assets[0].summary.main.price,41,
   'REST must not erase the valid live reading: '+JSON.stringify(bad));
 }
});

test('B342: typing defers the live paint, one pending timer, then paints latest',()=>{
 const {env}=loadLive();
 env.busy=true;
 env.push(top(41,10000)); env.advance(200);
 env.push(top(42,20000)); env.advance(200);
 env.push(top(43,30000));
 assert.equal(env.renders,0,'typing is never interrupted');
 assert.equal(env.timers.size,1,'later readings share the one pending paint');
 env.advance(30000);
 assert.equal(env.renders,0,'still typing: deferred, not spent or forced');
 assert.equal(env.timers.size,1);
 env.busy=false; env.advance(800);
 assert.equal(env.renders,1,'the owed paint lands after blur, no new trade needed');
 assert.equal(env.data.assets[0].summary.main.price,43,'and it paints the latest reading');
 env.advance(5000);
 assert.equal(env.renders,1,'no retry chains left behind');
});

test('B342: throttle kept, busy at throttle expiry still defers',()=>{
 const {env}=loadLive();
 env.push(top(41,10000));
 assert.equal(env.renders,1);
 env.push(top(42,20000));
 env.advance(899);
 assert.equal(env.renders,1,'900ms throttle');
 env.busy=true; env.advance(1);
 assert.equal(env.renders,1,'busy when the throttle expires: no paint');
 env.busy=false; env.advance(800);
 assert.equal(env.renders,2,'throttled reading deferred, never dropped');
});

test('B342: stopping live cancels its pending paint, reconnect paints again',()=>{
 const {env,live}=loadLive();
 env.busy=true; env.push(top(41,10000));
 assert.equal(env.timers.size,1);
 live.stopLive();
 assert.equal(env.timers.size,0,'no stale timer may block the next connection');
 env.busy=false; live.ensureLive('tsla');
 env.push(top(42,20000));
 assert.equal(env.renders,1);
});

test('C1 ref never moves the score, verdict, deviation or clock',()=>{
 const {env}=loadLive();
 env.push(top(41,10000)); // live pool: +2.5% from the $40 REST aggregate
 const a=env.data.assets[0], before=structuredClone(a.summary);
 const renders=env.renders;
 // Sensitivity first: this ref WOULD change the score if it were taken
 // (it sits on the main pool, exactly like the measured MCDx C1), so a
 // green result below cannot be a fixture that proves nothing.
 assert.notEqual(summarizePools(before.pools,41,{open:true}).points,before.points,
  'fixture ref would have bought price points');
 env.push({kind:'ref',asset:'tsla',price:41,at:iso(NOW+20000)});
 env.push({kind:'ref',asset:'tsla',price:40.9,at:iso(NOW+30000)});
 assert.deepEqual(a.summary,before,'summary byte-identical after ref frames');
 assert.equal(a.summary.referencePrice,40);
 assert.equal(a.summary.referenceKind,'coingecko_rwa_aggregate');
 assert.equal(a.rwa.lastUpdated,iso(NOW-90000),'reference clock stays the REST one');
 assert.equal(a.liveRef,undefined);
 assert.equal(env.renders,renders,'a ref frame does not even paint');
 // And it was never stored: a REST check replaying live readings brings
 // back the pool, still scored against the REST aggregate.
 env.rest();
 const b=env.data.assets[0];
 assert.equal(b.summary.main.price,41,'live pool still wins over REST');
 assert.deepEqual(b.summary,before,'replay cannot resurrect a ref');
});

test('C1 + >15%: a streamed ref cannot launder an incoherent pool',()=>{
 // The rebase merge, locked: fix-score rejects a live reading >15% from
 // the comparison, C1 removal fixes that comparison as the REST RWA
 // aggregate. A ref the old client would have accepted must not become
 // the yardstick that lets an incoherent pool through.
 const {env}=loadLive();
 const jumped=pools().map(p=>p.address==='pool-main'?{...p,price:47}:p);
 assert.ok(Math.abs(summarizePools(jumped,40,{open:true}).deviationPct)>15,
  'fixture pool is incoherent against the $40 REST aggregate');
 assert.ok(Math.abs(summarizePools(jumped,44,{open:true}).deviationPct)<=15,
  'and would pass against the $44 streamed ref, so this proves the merge');
 const before=structuredClone(env.data.assets[0].summary);
 env.push({kind:'ref',asset:'tsla',price:44,at:iso(NOW+10000)});
 env.push(top(47,20000));
 const a=env.data.assets[0];
 assert.deepEqual(a.summary,before,'last coherent REST reading stays');
 assert.equal(a.summary.referencePrice,40);
 assert.equal(a.liveRef,undefined);
 assert.equal(env.renders,0,'neither frame paints');
 env.push(top(41,30000));
 assert.equal(a.summary.main.price,41,'a coherent tick still lands');
 assert.equal(a.summary.referencePrice,40,'still scored against REST RWA');
});

test('a11y: a live paint restores keyboard focus instead of dropping to BODY',()=>{
 const {env}=loadLive();
 assert.equal(env.doc.activeElement.id,'watch');
 env.push(top(41,10000));
 assert.ok(env.renders>0,'live reading painted');
 assert.equal(env.doc.activeElement.id,'watch','focus back on #watch after render');
 assert.equal(env.focusScrolls,undefined,'on-screen focus: scroll place kept');
});
