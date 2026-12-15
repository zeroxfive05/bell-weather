import test from 'node:test'; import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {summarizePools} from '../lib.mjs';

// QA-J integration (2026-12-15), adapted from the source-arbitration and
// fix-qa-j-extra-visual canaries: the arbitration and focus blocks run
// as-is from public/app.js (not a copy of their logic), with the real
// summarizePools and a fake DOM. No Chromium, no API.
const src=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');
const block=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);
 assert.ok(i>=0&&j>i,`${a} .. ${b}`);return src.slice(i,j)};

const {arbitrateAsset,arbitrateSnapshot}=new Function('summarizePools',
 block('const readingAt=','const freshClient=new Map();')
 +';return {arbitrateAsset,arbitrateSnapshot}')(summarizePools);
const T=Date.parse('2026-12-15T02:00:00Z'), iso=ms=>new Date(T+ms).toISOString();
const M={open:true};
const row=({price=40,reserve=900000,poolsAt=0,ref=40,refAt=-90000,median=null,
 medianAt=0,chartTo=null,tried=undefined,failed=undefined}={})=>({
 id:'tsla',fetchedAt:iso(poolsAt),
 freshness:{poolsFetchedAt:iso(poolsAt),referenceLastUpdated:iso(refAt)},
 summary:summarizePools([{address:'p1',price,reserve,volume24h:1000},
  {address:'p2',price:price*.999,reserve:300000,volume24h:500}],ref,M),
 rwa:{price:ref,lastUpdated:iso(refAt)},
 venues:median?{venues:9,medianPrice:median,fetchedAt:iso(medianAt),mainVsMedianPct:0}:null,
 chart:chartTo==null?null:{to:iso(chartTo),points:[[T,price,null]]},
 _chartTried:tried,_chartFailed:failed});

test('arbitration: per metric the newer reading wins, never backwards',()=>{
 // Cached/cooldown snapshot older than the check on screen: check stays.
 let out=arbitrateAsset(row({price:41,reserve:910000,poolsAt:50000}),row({price:40,poolsAt:0}),M);
 assert.equal(out.summary.main.price,41,'older snapshot pools never overwrite a check');
 assert.equal(out.summary.main.reserve,910000);
 // Newer snapshot pools win over an older check (late check race too).
 out=arbitrateAsset(row({price:41,poolsAt:0}),row({price:42,poolsAt:60000}),M);
 assert.equal(out.summary.main.price,42,'newer pools win');
 // A newer summary-null row (server incoherence gate) is not resurrected
 // into the old verdict, and no median hangs beside a missing verdict.
 out=arbitrateAsset(row({price:41,poolsAt:0,median:40.5,medianAt:0}),
  {...row({poolsAt:60000}),summary:null,venues:null},M);
 assert.equal(out.summary,null,'newer null summary stays null');
 assert.equal(out.venues,null);
 // 30-minute depth median never replaces the median read at check time;
 // main-vs-median recomputed against the winning main price.
 out=arbitrateAsset(row({price:41,poolsAt:0,median:40.5,medianAt:50000}),
  row({price:42,poolsAt:60000,median:39,medianAt:-1800000}),M);
 assert.equal(out.venues.medianPrice,40.5,'newer median kept');
 assert.ok(Math.abs(out.venues.mainVsMedianPct-(42-40.5)/40.5*100)<1e-9,
  'main-vs-median recomputed against the winning main price');
 assert.equal(out.venues.fetchedAt,iso(50000),'kept median keeps its own clock');
 // The opened token's fresh median replaces the depth copy; a tickers
 // hiccup (null) never erases the labelled median.
 out=arbitrateAsset(row({median:39,medianAt:-1800000}),row({poolsAt:1000,median:40.5,medianAt:50000}),M);
 assert.equal(out.venues.medianPrice,40.5,'incoming newer median wins');
 out=arbitrateAsset(row({median:40.5,medianAt:50000}),row({poolsAt:60000}),M);
 assert.equal(out.venues.medianPrice,40.5,'tickers hiccup keeps labelled median');
 // RWA comparison: newer last_updated wins and re-scores the winning
 // pools, so the deviation printed is against that same comparison.
 out=arbitrateAsset(row({price:41,poolsAt:0,ref:40.8,refAt:-30000}),
  row({price:41.2,poolsAt:60000,ref:40,refAt:-90000}),M);
 assert.equal(out.rwa.price,40.8,'newer RWA wins');
 assert.equal(out.summary.referencePrice,40.8);
 assert.ok(Math.abs(out.summary.deviationPct-(41.2-40.8)/40.8*100)<1e-9,
  'deviation matches the comparison shown');
 assert.equal(out.freshness.referenceLastUpdated,iso(-30000),
  'reference clock follows the winning copy');
 // Incoherent mixed pair (>15%) is refused: the server pair stays.
 out=arbitrateAsset(row({price:41,poolsAt:0,ref:30,refAt:-10000}),
  row({price:41,poolsAt:60000,ref:40,refAt:-90000}),M);
 assert.equal(out.rwa.price,40,'incoherent mix refused');
 assert.ok(Math.abs(out.summary.deviationPct)<=15);
 // Snapshot: FX newer wins both ways, an unknown asset passes through.
 let snap=arbitrateSnapshot({fx:{fetchedAt:iso(50000),rates:{IDR:16000}},
   assets:[row({price:41,poolsAt:50000})]},
  {fx:{fetchedAt:iso(0),rates:{IDR:15900}},market:M,
   assets:[row({price:40,poolsAt:0}),{id:'nvda',summary:null}]});
 assert.equal(snap.fx.rates.IDR,16000,'older FX copy never wins');
 assert.equal(snap.assets[0].summary.main.price,41);
 assert.equal(snap.assets[1].id,'nvda');
 snap=arbitrateSnapshot({fx:{fetchedAt:iso(0),rates:{IDR:15900}},assets:[]},
  {fx:{fetchedAt:iso(50000),rates:{IDR:16000}},market:M,assets:[]});
 assert.equal(snap.fx.rates.IDR,16000,'incoming newer FX wins');
 // Wiring + different metrics untouched: both call sites present, the
 // Jupiter route quote and the live-frame guard stay their own metric.
 assert.ok(src.includes('if(data) arbitrateSnapshot(data,fresh);'),'load wired');
 assert.ok(src.includes('data.assets[i]=arbitrateAsset(old,'),'check wired');
 assert.ok(src.includes("if(r.kind!=='top'&&r.kind!=='pool')return false"),
  'ref frames still refused');
 assert.ok(src.includes("'/api/quote?asset='"),'Jupiter quote still its own route');
 const api=readFileSync(new URL('../api-core.mjs',import.meta.url),'utf8');
 assert.ok(api.includes('.sort((a,b)=>(Date.parse(b.lastUpdated'),
  'server ref fallback picks the newer copy');
});

test('arbitration x C079: chart by last point, its revalidation clock rides along',()=>{
 // Newer chart kept; a null chart never erases the copy on screen.
 let out=arbitrateAsset(row({chartTo:50000}),row({poolsAt:60000,chartTo:-1800000}),M);
 assert.equal(out.chart.to,iso(50000),'newer chart kept');
 out=arbitrateAsset(row({chartTo:50000}),row({poolsAt:60000}),M);
 assert.equal(out.chart.to,iso(50000),'null chart keeps the copy');
 // Integration defect: arbitration fills the kept chart before load()'s
 // C079 rescue (`!a.chart`) can run, so without the clock riding along
 // _chartTried was lost and the detail's 60s background revalidation
 // (`a.chart&&a._chartTried&&...`) never fired again -- a chart frozen
 // for the whole tab while the snapshot stayed degraded.
 out=arbitrateAsset(row({chartTo:50000,tried:T-120000,failed:false}),
  row({poolsAt:60000}),M);
 assert.equal(out.chart.to,iso(50000));
 assert.equal(out._chartTried,T-120000,'kept chart keeps its revalidation clock');
 assert.equal(out._chartFailed,false);
 // The other way the metadata follows the winning chart too: a newer
 // snapshot chart does not inherit the old lazy-fetch clock.
 out=arbitrateAsset(row({poolsAt:60000,chartTo:0,tried:T-120000,failed:false}),
  row({poolsAt:0,chartTo:50000}),M);
 assert.equal(out.chart.to,iso(50000),'newer snapshot chart wins');
 assert.equal(out._chartTried,undefined,'no stale lazy clock on a snapshot chart');
 // The C079 rescue and the 60s revalidation it feeds are still wired.
 assert.ok(src.includes('if(old&&!a.chart&&old.chart)'),'load keeps the last chart');
 assert.ok(src.includes('(a.chart&&a._chartTried&&Date.now()-a._chartTried>60000)'),
  'detail revalidates a minute-old chart');
});

// Fake DOM just big enough for the real captureFocus/restoreFocus.
function focusEnv({w=390,h=844}={}){
 const doc={body:{id:''},activeElement:null,nodes:new Map(),
  querySelector:sel=>doc.nodes.get(sel)||null};
 doc.activeElement=doc.body;
 const el=({id='',classes=[],rect={top:100,bottom:140,left:10,right:110,width:100,height:40},
   attrs={}}={})=>({id,rect,focused:null,scrolled:null,
   classList:{contains:c=>classes.includes(c)},
   hasAttribute:k=>k in attrs,getAttribute:k=>attrs[k],
   getBoundingClientRect(){return this.rect},
   focus(o){this.focused=o;doc.activeElement=this},
   scrollIntoView(o){this.scrolled=o}});
 const fns=new Function('document','CSS','innerHeight','innerWidth',
  block('function captureFocus()','\nfunction userBusy()')
  +';return {captureFocus,restoreFocus}')(doc,{escape:x=>x},h,w);
 return {doc,el,...fns};
}

test('C079: chart focus is captured by stable class, not the minted id',()=>{
 const {doc,el,captureFocus}=focusEnv();
 doc.activeElement=el({id:'chart2',classes:['chart-box','candle-box']});
 assert.equal(captureFocus(),'.chart-box.candle-box',
  '#chart2 never exists after a re-render (chartSeq++)');
 doc.activeElement=el({id:'chart3',classes:['chart-box']});
 assert.equal(captureFocus(),'.chart-box');
 doc.activeElement=el({id:'watch'});
 assert.equal(captureFocus(),'#watch','plain ids unchanged');
 doc.activeElement=el({attrs:{'data-range':'7d'}});
 assert.equal(captureFocus(),'[data-range="7d"]','data selectors unchanged');
 doc.activeElement=el({id:'refresh'});
 assert.equal(captureFocus(),null);
 doc.activeElement=doc.body;
 assert.equal(captureFocus(),null);
});

test('C117: restoreFocus keeps the place on screen, reveals focus off it',()=>{
 const {doc,el,restoreFocus}=focusEnv(); // 390x844 phone
 const on=el({id:'watch'}); doc.nodes.set('#watch',on);
 restoreFocus('#watch');
 assert.deepEqual(on.focused,{preventScroll:true});
 assert.equal(doc.activeElement,on);
 assert.equal(on.scrolled,null,'on-screen focus: scroll place kept');
 // QA-J Learn: refresh mid smooth-scroll left the focused example at
 // y=1379..1432 in an 844 viewport.
 const below=el({id:'learnExampleTop',
  rect:{top:1379,bottom:1432,left:31,right:359,width:328,height:53}});
 doc.nodes.set('#learnExampleTop',below);
 restoreFocus('#learnExampleTop');
 assert.deepEqual(below.focused,{preventScroll:true});
 assert.deepEqual(below.scrolled,{block:'nearest',inline:'nearest',behavior:'instant'},
  'below the fold: revealed, not left under the old scrollY');
 // QA-J chips: a partly clipped chip (353..490 in 390) is revealed too.
 const clipped=el({rect:{top:250,bottom:294,left:353,right:490,width:137,height:44}});
 doc.nodes.set('.chip',clipped);
 restoreFocus('.chip');
 assert.ok(clipped.scrolled,'clipped focus revealed');
 restoreFocus(null); restoreFocus('#gone'); // neither may throw
 // Every render that can land under the keyboard restores through the
 // helper: news x2, fresh check, live paint, lazy chart x2, and load()
 // again after its rAF scroll. Snap no longer fights the focus scroll.
 assert.equal((src.match(/restoreFocus\(f\)/g)||[]).length,6,
  'news, fresh, live and lazy-chart renders all restore focus');
 assert.ok(src.includes("requestAnimationFrame(()=>{scrollTo({top:y,left:0,behavior:'instant'});restoreFocus(focusSel)})"),
  'focus re-checked after the restored scroll');
 // C079 HP: html is scroll-behavior:smooth, so a bare scrollTo(0,y)
 // restoration kept animating after restoreFocus corrected it and slid
 // the focused chart off screen (candle top -172). Every old-position
 // restoration is instant; intentional navigation keeps its own smooth.
 assert.ok(!/scrollTo\(0,y\)[;})]/.test(src),'no smooth scroll restoration left');
 assert.ok(!src.includes('document.querySelector(focusSel)?.focus'),
  'no bare preventScroll restore left in load');
 assert.ok(!/\.checker-chips\{[^}]*mandatory/.test(css),'chips snap not mandatory');
 assert.ok(css.includes('.checker-chips:focus-within{scroll-snap-type:none}'));
});
