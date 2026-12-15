import test from 'node:test'; import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createApi} from '../api-core.mjs';
import {ASSETS,matchingHeadline} from '../lib.mjs';
// Parent-check 2026-12-15 remainders: hard wallet page cap, Meta headline,
// SSE cooldown instead of session death, client-receipt chart TTL, and the
// t.today key that turned out to exist in all twelve languages.
const json=(data,status=200)=>({ok:status<300,status,headers:{get:()=>null},json:async()=>data});
const walletFetch=(totals,st)=>async url=>{const u=new URL(url),
  address=u.pathname.split('/').at(-2),page=+u.searchParams.get('page'); st.calls++;
  const total=totals[address]??0,n=Math.max(0,Math.min(100,total-(page-1)*100));
  return json({data:{attributes:{total_holdings:total,balances:Array.from({length:n},
    (_,i)=>({network:'solana',address:`row-${address}-${page}-${i}`}))}}})};
const wallet=(api,address,ip)=>api.handle('/api/wallet',new URLSearchParams({address}),{ip});

test('wallet page budget is a hard upstream cap, page one included',async()=>{
  const st={calls:0},totals=Object.fromEntries(ASSETS.slice(0,5).map(a=>[a.mint,100]));
  const api=createApi({key:'dummy',fetchImpl:walletFetch(totals,st),
    rateLimits:{wallet:1000,walletPages:1,walletPagesGlobal:1}});
  const codes=[];
  for(let i=0;i<5;i++)codes.push((await wallet(api,ASSETS[i].mint,'9.9.9.'+i)).statusCode);
  assert.deepEqual(codes,[200,429,429,429,429]);
  assert.equal(st.calls,1,'refused requests across IPs spend nothing upstream');
  // The rest of a whale is refused before it is read, and the refusal does
  // not poison the budget for a small wallet that still fits.
  const st2={calls:0},[a,b]=[ASSETS[0].mint,ASSETS[1].mint];
  const api2=createApi({key:'dummy',fetchImpl:walletFetch({[a]:500,[b]:100},st2),
    rateLimits:{wallet:1000,walletPages:1000,walletPagesGlobal:3}});
  assert.equal((await wallet(api2,a,'1.1.1.1')).statusCode,429,'5 pages over a 3 budget');
  assert.equal(st2.calls,1,'only the charged page one was read');
  assert.equal((await wallet(api2,b,'2.2.2.2')).statusCode,200,'a fitting wallet still served');
  // A 10,000-holding wallet still reads complete on the default budget.
  const st3={calls:0};
  const api3=createApi({key:'dummy',fetchImpl:walletFetch({[a]:10000},st3)});
  assert.equal((await wallet(api3,a,'1.1.1.1')).statusCode,200);
  assert.equal(st3.calls,100);
});

test('wallet Retry-After waits for the last full bucket, not the first',async()=>{
  let t=1000000; const st={calls:0};
  const [a,b,c]=ASSETS.slice(0,3).map(x=>x.mint);
  const api=createApi({key:'dummy',rateNow:()=>t,
    fetchImpl:walletFetch({[a]:100,[b]:100,[c]:100},st),
    rateLimits:{wallet:1000,walletPages:1,walletPagesGlobal:2}});
  assert.equal((await wallet(api,b,'2.2.2.2')).statusCode,200); // global bucket at t
  t+=30000;
  assert.equal((await wallet(api,a,'1.1.1.1')).statusCode,200); // own bucket 30s newer, both full
  t+=1000;
  const r=await wallet(api,c,'1.1.1.1');
  assert.equal(r.statusCode,429);
  assert.equal(+r.headers['retry-after'],59,'not 29: the own bucket resets last');
  assert.equal(st.calls,2);
});

test('Meta is the company, not a meta analysis; generic cashtags are uppercase',()=>{
  const A=id=>ASSETS.find(x=>x.id===id);
  for(const [id,t] of [['meta','A meta analysis of crypto'],['meta','Meta-analysis of tokenized stocks'],
    ['meta','metaverse land sales fall'],['coin','$coin meme pumps'],['meta','the meta is shifting']])
    assert.equal(matchingHeadline(A(id),t),false,id+': '+t);
  for(const [id,t] of [['meta','Meta raises capex guidance'],['meta','Meta Platforms earnings'],
    ['meta',"Meta's data center expansion"],['meta','$META jumps'],['meta','METAx volume rises'],
    ['coin','$COIN jumps after earnings'],['tsla','$tsla tokenized volume']])
    assert.equal(matchingHeadline(A(id),t),true,id+': '+t);
});

test('client: SSE cools down and wakes, chart TTL counts from receipt',()=>{
  const s=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  assert.ok(!/liveDead=true/.test(s),'no session-long live death');
  assert.match(s,/liveDeadUntil=Date\.now\(\)\+jitter\(300000\)/,'five minute cooldown');
  assert.match(s,/Date\.now\(\)<liveDeadUntil/,'cooldown is what ensureLive checks');
  assert.match(s,/liveWake=setTimeout/,'the token on screen retries when it lifts');
  assert.equal([...s.matchAll(/_clientAt:Date\.now\(\)/g)].length,2,'chart and candles stamp receipt');
  assert.equal([...s.matchAll(/_clientAt\|\|0\)<60000/g)].length,2,'both TTLs read it');
  assert.ok(!/Date\.parse\(chartCache/.test(s)&&!/Date\.parse\(candleCache/.test(s),
    'server fetchedAt never drives the client TTL');
});

test('t.today exists in all twelve languages',()=>{
  const s=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  const early=[...s.matchAll(/today:'([^']+)'/g)].map(m=>m[1]);
  assert.equal(early.length,5,'en/id/es/pt/vi in the hand-written tables');
  const line=s.split('\n').find(l=>l.startsWith('Object.assign(T,{"zh"'));
  const rest=JSON.parse(line.slice(line.indexOf('{'),line.lastIndexOf('}')+1));
  assert.deepEqual(Object.keys(rest).sort(),['fr','hi','ja','ko','th','tr','zh']);
  for(const [k,v] of Object.entries(rest)) assert.ok(v.today,k+' today: '+v.today);
});
