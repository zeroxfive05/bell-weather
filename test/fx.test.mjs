import test from 'node:test';
import assert from 'node:assert/strict';
import {createApi} from '../api-core.mjs';

// Daily reference rates (ECB + Frankfurter), fixture-only: no live calls.
// Dates are generated relative to today because the endpoint filters to the
// requested range; values are plainly synthetic test numbers.
const day=offset=>new Date(Date.now()+offset*86400000).toISOString().slice(0,10);
function ecbCsv(){
  const head='KEY,CURRENCY,TIME_PERIOD,OBS_VALUE,TITLE_COMPL,UNIT';
  const rows=[head];
  for(let i=60;i>=2;i--){
    const d=day(-i), usd=1.10+(60-i)*0.0001;
    const title=`"ECB reference exchange rate, daily, 2.15 pm (C.E.T.)"`;
    rows.push(`EXR.D.USD.EUR.SP00.A,USD,${d},${usd.toFixed(4)},${title},USD`);
    if(i!==10) rows.push(`EXR.D.IDR.EUR.SP00.A,IDR,${d},${(19800+(60-i)).toFixed(2)},${title},IDR`); // one missing leg
    rows.push(`EXR.D.GBP.EUR.SP00.A,GBP,${d},0.8350,${title},GBP`);
    rows.push(`EXR.D.USD.EUR.SP00.A,USD,${d},,${title},USD`); // non-numeric row dropped, never overwrites
  }
  return rows.join('\n');
}
const textResponse=(body,status=200)=>({ok:status<400,status,headers:{get:()=>null},text:async()=>body,json:async()=>JSON.parse(body)});
async function call(api,qs){
  const r=await api.handle('/api/fx',new URLSearchParams(qs));
  return {status:r.statusCode,headers:r.headers,body:JSON.parse(r.body)};
}

test('ECB daily forex: direct EUR/USD, calculated cross rate, missing leg dropped',async()=>{
  const calls=[];
  const api=createApi({legacyRoutes:true,fetchImpl:async url=>{calls.push(String(url));return textResponse(ecbCsv())}});
  const eur=await call(api,'pair=EURUSD&range=90d');
  assert.equal(eur.status,200);
  assert.equal(eur.body.kind,'daily_reference');
  assert.equal(eur.body.cross,false);
  assert.equal(eur.body.unit,'USD per EUR');
  assert.equal(eur.body.points.length,59);
  assert.equal(eur.body.lastDate,day(-2));
  assert.ok(Math.abs(eur.body.last-(1.10+58*0.0001))<1e-9);
  assert.equal(eur.headers['cache-control'],'public, max-age=3600');
  // No invented market structure anywhere in the response.
  for(const k of ['candles','ohlc','volume','vwap','score','verdict']) assert.ok(!(k in eur.body),k);
  assert.ok(eur.body.points.every(p=>p.length===2));

  const idr=await call(api,'pair=USDIDR&range=90d');
  assert.equal(idr.status,200);
  assert.equal(idr.body.cross,true);
  assert.match(idr.body.source,/cross rate calculated by TickerOwl/);
  assert.equal(idr.body.points.length,58); // the date without an IDR leg is gone
  assert.ok(!idr.body.points.some(p=>new Date(p[0]).toISOString().slice(0,10)===day(-10)));
  assert.ok(Math.abs(idr.body.last-(19858)/(1.10+58*0.0001))<1e-6); // IDR per EUR / USD per EUR
  assert.ok(idr.body.changePct.d1!=null&&idr.body.changePct.d30!=null);
  assert.equal(idr.body.changePct.y1,null); // a 90-day window cannot claim a year
  assert.equal(calls.length,1); // one ECB call per range, cached for every pair
  assert.match(calls[0],/^https:\/\/data-api\.ecb\.europa\.eu\/service\/data\/EXR\/D\.USD\+GBP\+JPY\+IDR\+AUD\+CHF\+CNY\+CAD\+NZD\.EUR\.SP00\.A\?/);
});

test('Frankfurter metals keep weekend rows and say what they are',async()=>{
  const rows=[];
  for(let i=60;i>=1;i--) rows.push({date:day(-i),base:'xau',quote:'usd',rate:3700+(60-i)});
  rows.push({date:day(-1),base:'xag',quote:'usd',rate:45}); // wrong base, ignored
  const api=createApi({legacyRoutes:true,fetchImpl:async()=>textResponse(JSON.stringify(rows))});
  const xau=await call(api,'pair=XAUUSD&range=90d');
  assert.equal(xau.status,200);
  assert.equal(xau.body.points.length,60);
  assert.ok(xau.body.points.some(p=>new Date(p[0]).getUTCDay()===6)); // a Saturday stays
  assert.equal(xau.body.unit,'USD per troy ounce');
  assert.match(xau.body.note,/Not spot or LBMA/);
  assert.equal(xau.body.last,3759);
});

test('fx allowlist, default range, upstream failure and stale fallback',async()=>{
  let fail=false;
  const api=createApi({legacyRoutes:true,fetchImpl:async()=>{
    if(fail) return textResponse('slow down',429);
    return textResponse(ecbCsv());
  }});
  assert.equal((await call(api,'pair=BTCUSD&range=90d')).status,400);
  assert.equal((await call(api,'pair=EURUSD&range=1m')).status,400);
  assert.equal((await call(api,'range=90d')).status,400);
  const ok=await call(api,'pair=EURUSD'); // default 1y
  assert.equal(ok.status,200); assert.equal(ok.body.range,'1y'); assert.equal(ok.body.stale,false);

  // Six hours later the upstream rate-limits: the last good copy is served,
  // labelled stale and never CDN-cached.
  const realNow=Date.now; Date.now=()=>realNow()+7*3600000; fail=true;
  try{
    const stale=await call(api,'pair=EURUSD');
    assert.equal(stale.status,200);
    assert.equal(stale.body.stale,true);
    assert.equal(stale.body.last,ok.body.last);
    assert.equal(stale.body.fetchedAt,ok.body.fetchedAt);
    assert.equal(stale.headers['cache-control'],'no-store');
    // A range with no cache at all is an honest 502, not invented points.
    assert.equal((await call(api,'pair=EURUSD&range=5y')).status,502);
  } finally { Date.now=realNow; }
});
