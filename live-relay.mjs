// Live selected-token relay (persistent Node host only, e.g. Clever; the
// Netlify Function adapter does not expose it and the client falls back
// to REST).
//
// One shared CoinGecko WebSocket for the whole process, key in a server
// header only, never in a URL or anything a browser can see. Only the
// token a connected browser actually selected is subscribed (docs: 10
// sockets, 100 subscriptions per channel, 0.1 credit per response):
//   G1 OnchainSimpleTokenPrice — top pool price + reserve, per trade.
//   G2 OnchainTrade — every eligible Solana pool of that token (base =
//      our mint, from the same REST pool list the screen uses), price
//      per trade. Reserve does not ride G2: the main pool's money moves
//      with G1, other pools' stays the REST reading, UI labelled so.
// CGSimplePrice (C1) is deliberately NOT subscribed: it is the token's
// own combined coin price, main pool included, not the REST all-issuer
// RWA aggregate the score compares against. Measured 2026-12-15, MCDx
// C1 $289.53 sat on the $289.49 main pool while that aggregate was
// $288.62, so scoring against C1 would shrink the deviation and label
// a different definition as the same reference. The reference stays the
// REST RWA reading, with its own clock and lag on screen.
// Measured 2026-12-15 with the US market open: G2 `pu` is exactly what
// REST base_token_price_usd becomes (3/3 traded TSLAx pools matched the
// REST read after, to the digit; quiet pools matched their REST price),
// live trades arrived 2-23s after the trade, and the first message per
// pool is its last trade — up to 125 days old for a dead SLVx pool, so
// readings older than two minutes at receipt are dropped here, never
// dressed as live. None of this is a guaranteed one-second tick or
// the actual US share price: thin tokens stay quiet until they trade. Browsers get plain SSE; REST
// /api/check remains the baseline and the fallback.
import {ASSETS,num} from './lib.mjs';
import {CATALOG} from './catalog.mjs';
import {connectWebSocket} from './ws-client.mjs';

const IDENT={G1:JSON.stringify({channel:'OnchainSimpleTokenPrice'}),
 G2:JSON.stringify({channel:'OnchainTrade'})};
const byId=new Map([...ASSETS,...CATALOG].map(a=>[a.id,a]));
const byMint=new Map([...ASSETS,...CATALOG].map(a=>[a.mint,a.id]));
export const liveAsset=id=>byId.get(id)||null;
// Only the fields the UI may use, validated; anything else upstream sends
// (session ids, tx hashes, senders, market cap) never reaches a browser.
export function liveReading(m,nowMs=Date.now()){
 if(!m||m.c!=='G1'||m.n!=='solana')return null;
 const id=byMint.get(m.ta); if(!id)return null;
 const p=Number(m.p),r=Number(m.r),t=Number(m.t);
 if(![p,r,t].every(Number.isFinite)||!(p>0)||!(r>0)||!(t>0)||t>8.64e12||!/^[A-Za-z0-9-]{1,64}$/.test(m.pa||''))return null;
 // G1 t is the send time (measured 0-1s old), so the G2 bound fits: an
 // old snapshot is not live, and a future at must never reach the client,
 // whose never-go-backwards guard would then reject every real reading.
 if(nowMs-t*1000>120000||t*1000-nowMs>60000)return null;
 return {kind:'top',asset:id,price:p,reserve:r,
  totalReserve:Number(m.tr)>0?Number(m.tr):null,
  pool:m.pa,at:new Date(t*1000).toISOString()};
}
export function tradeReading(m,poolAsset,nowMs=Date.now()){
 if(!m||m.c!=='G2'||m.n!=='solana'||typeof m.pa!=='string')return null;
 const id=poolAsset.get(m.pa); if(!id)return null; // only pools we asked for
 const p=Number(m.pu),t=Number(m.t); // t is milliseconds on G2
 if(![p,t].every(Number.isFinite)||!(p>0)||!(t>0))return null;
 // The opening message is the pool's last trade, however old. A trade
 // that just happened measured 2-23s at receipt; anything over two
 // minutes is history the REST baseline already covers.
 if(nowMs-t>120000||t-nowMs>60000)return null;
 return {kind:'pool',asset:id,price:p,pool:m.pa,at:new Date(t).toISOString()};
}

// CoinGecko documents no WebSocket limit close code (docs checked
// 2026-12-15: ping/pong, and reconnect with backoff after deployments
// and reboots), so a plain close must stay a plain reconnect. Only an
// unambiguous limit signal counts: a numeric 429 (or the private-use
// 4429), or limit words in a close reason or control message. Price
// data and ping epochs are never scanned -- an epoch that merely
// contains the digits 429 was a real probe false positive.
const LIMIT_TEXT=/\b429\b|\brate[\s_-]?limit(?:ed|s)?\b|\btoo many requests\b|\bcredits?\b[^.]{0,40}\b(?:exceed\w*|insufficient|exhaust\w*)\b/i;
function limitSignal(x,depth=0){
 if(!x||typeof x!=='object'||depth>2)return false;
 if(x.code===429||x.code===4429||x.status===429)return true;
 if([x.reason,x.message,x.error].some(v=>typeof v==='string'&&LIMIT_TEXT.test(v)))return true;
 return limitSignal(x.error,depth+1);
}

export function createLiveRelay({key='',connect=connectWebSocket,proxy=null,
 fetchImpl=fetch,now=Date.now,
 maxClients=200,maxPerIp=4,heartbeatMs=15000,streamMs=150000,log=console.error,
 maxOpensPerMinute=30,maxOpensGlobalPerMinute=300,maxTokens=40,confirmMs=15000,maxDiscovery=4}={}){
 const clients=new Map(); // assetId -> Set<send>
 const perIp=new Map(), last=new Map(); // assetId -> {top,pools:Map}
 const poolLists=new Map(), poolInFlight=new Map(); // assetId -> {at,addrs}
 const poolAsset=new Map(); // subscribed pool address -> assetId
 const streams=new Set(); // open SSE stop()
 let ws=null,connecting=null,backoff=1000,timer=null,confirmTimer=null,total=0,closed=false,halted=false;
 let confirmed=new Set(), poolCooldownUntil=0, wsSince=0, clockOffset=0;
 // Staleness is judged in upstream time (offset from the upgrade Date
 // header, 0 when absent): a host a minute slow used to drop every
 // fresh reading as "future", and a fast host called fresh trades old.
 const nowUp=()=>now()+clockOffset;
 // Open-rate bounds (security audit 2026-12-15 S1/S3): concurrency caps
 // alone never limited how fast streams open and close, so one address
 // could cycle the catalog, spending a pool-discovery REST call and a
 // fresh upstream socket per token. 30 opens/min/IP is far above a
 // visitor switching tokens plus the 150s recycle; 300/min and 40
 // tokens watched at once bound the process (G1 stays well inside the
 // 100-subscription channel). Past a bound the answer is 429 before any
 // stream and REST stays in charge -- never a cached price.
 const openBuckets=new Map(); let opensGlobal=null;
 function admit(id,ip){
  if(!key||halted||!byId.has(id)||total>=maxClients||(perIp.get(ip)||0)>=maxPerIp)return false;
  if(!clients.get(id)?.size&&wanted().length>=maxTokens)return false;
  const t=now();
  const bucket=(get,set)=>{let b=get(); if(!b||t-b.at>=60000){b={at:t,n:0};set(b)} return b};
  const mine=bucket(()=>openBuckets.get(ip),b=>openBuckets.set(ip,b));
  if(openBuckets.size>5000) for(const [k,v] of openBuckets){if(t-v.at>=60000)openBuckets.delete(k);if(openBuckets.size<=4000)break}
  const all=bucket(()=>opensGlobal,b=>{opensGlobal=b});
  if(mine.n>=maxOpensPerMinute||all.n>=maxOpensGlobalPerMinute)return false;
  mine.n++; all.n++; return true;
 }
 const wanted=()=>[...clients.keys()].filter(id=>clients.get(id).size);
 const sendUp=(ident,data)=>{if(ws&&confirmed.has(ident))ws.send(JSON.stringify(
  {command:'message',identifier:ident,data:JSON.stringify(data)}))};
 const setTokens=(ids,action='set_tokens')=>{if(ids.length)sendUp(IDENT.G1,
  {'network_id:token_addresses':ids.map(id=>'solana:'+byId.get(id).mint),action})};
 const setPools=(addrs,action='set_pools')=>{if(addrs.length)sendUp(IDENT.G2,
  {'network_id:pool_addresses':addrs.map(a=>'solana:'+a),action})};
 // Eligible pools of one token, server-side from the same endpoint and
 // base-token filter as /api/check — a browser can never name a pool.
 // Five-minute list cache (prices themselves are live), one job per
 // token, and a 429 cools pool discovery down instead of retrying;
 // G1 and the REST baseline keep working either way.
 // One job per token was still 40 simultaneous REST calls when 40 new
 // tokens arrived together. Four at a time drains in about a second
 // normally; the queue is bounded by the 40-token cap, and a queued job
 // rechecks the cache, the 429 cooldown, and its viewers before it
 // spends a call.
 let discoveryActive=0; const discoveryQueue=[];
 const discoverySlot=()=>discoveryActive<maxDiscovery
  ?(discoveryActive++,Promise.resolve())
  :new Promise(r=>discoveryQueue.push(r));
 const discoveryDone=()=>{const next=discoveryQueue.shift();
  if(next)next(); else discoveryActive--};
 async function poolsFor(id){
  const hit=poolLists.get(id);
  if(hit&&now()-hit.at<5*60000)return hit.addrs;
  if(now()<poolCooldownUntil)return hit?.addrs||[];
  if(poolInFlight.has(id))return poolInFlight.get(id);
  const job=(async()=>{
   await discoverySlot();
   try{
    const again=poolLists.get(id);
    if(again&&now()-again.at<5*60000)return again.addrs;
    if(now()<poolCooldownUntil||!clients.get(id)?.size)return again?.addrs||[];
    const r=await fetchImpl(
     `https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/${byId.get(id).mint}/pools?page=1`,
     {headers:{accept:'application/json','x-cg-pro-api-key':key},
      signal:AbortSignal.timeout(12000),redirect:'error'});
    if(r.status===429){poolCooldownUntil=now()+15*60000;return hit?.addrs||[]}
    if(!r.ok)return hit?.addrs||[];
    const d=await r.json();
    const addrs=(d.data||[])
     .filter(x=>x.relationships?.base_token?.data?.id==='solana_'+byId.get(id).mint
       &&num(x.attributes?.base_token_price_usd)>0&&num(x.attributes?.reserve_in_usd)>=1000
       &&typeof x.attributes?.address==='string')
     .sort((a,b)=>num(b.attributes.reserve_in_usd)-num(a.attributes.reserve_in_usd))
     .slice(0,8).map(x=>x.attributes.address); // exactly the 8 summarizePools
     // shows: pools 9-20 were rejected by the client as unknown and only
     // starved the 90-pool process cap (five tokens could exhaust it)
    poolLists.set(id,{at:now(),addrs}); return addrs;
   }catch{return hit?.addrs||[]}
   finally{discoveryDone()}
  })().finally(()=>poolInFlight.delete(id));
  poolInFlight.set(id,job); return job;
 }
 async function watchPools(id){
  const addrs=await poolsFor(id);
  if(closed||!clients.get(id)?.size)return; // viewer left while we read
  // Stay inside the 100 subscriptions per channel: past 90 pools a new
  // token still gets its top pool, never an error storm.
  const fresh=addrs.filter(a=>!poolAsset.has(a)).slice(0,Math.max(0,90-poolAsset.size));
  for(const a of fresh)poolAsset.set(a,id);
  setPools(fresh);
 }
 function deliver(reading){
  if(!reading||!clients.get(reading.asset)?.size)return;
  const slot=last.get(reading.asset)||{top:null,pools:new Map()};
  const held=reading.kind==='pool'?slot.pools.get(reading.pool):slot[reading.kind];
  if(held&&reading.at<=held.at)return; // out of order never overwrites last
  if(reading.kind==='pool')slot.pools.set(reading.pool,reading);
  else slot[reading.kind]=reading;
  last.set(reading.asset,slot);
  for(const send of clients.get(reading.asset))send(reading);
 }
 function onMessage(raw){
  let m; try{m=JSON.parse(raw)}catch{return}
  if(!m||typeof m!=='object')return;
  if(m.type==='confirm_subscription'){
   confirmed.add(m.identifier); // backoff resets only after a stable socket
   if(m.identifier===IDENT.G1)setTokens(wanted());
   else if(m.identifier===IDENT.G2){setPools([...poolAsset.keys()]);
    for(const id of wanted())watchPools(id)}
   return}
  const p=m.c?m:m.message;
  // A limit can also arrive as a control message on an open socket,
  // not only as the upgrade HTTP status. Control only: a frame with a
  // channel code is price data and is never scanned for limit words.
  if(!p?.c&&limitSignal(m)){halt();return}
  // Anything that is not G2 goes through liveReading, which takes G1
  // only: a stray C1 frame can never become a reference here.
  deliver(p?.c==='G2'?tradeReading(p,poolAsset,nowUp()):liveReading(p,nowUp()));
 }
 function schedule(){ // reconnect only while somebody is watching
  if(closed||halted||timer||!wanted().length)return;
  timer=setTimeout(()=>{timer=null;ensure()},backoff*(0.75+Math.random()*0.5));
  backoff=Math.min(backoff*2,30000);
 }
 // A 429 is a hard stop for this lane, not a reconnect with backoff: no
 // retry, no other key or provider, no quieter rate. The relay stays
 // stopped for this process and REST remains the baseline; bringing
 // live back is a restart after the window, by decision. Streams
 // already open end here too -- they used to heartbeat on with no
 // upstream until the 150s recycle, holding their cap slots while the
 // browser believed live was up. (Pool discovery above is the REST
 // lane and keeps its own 15-minute cooldown, like api-core.) One log
 // line with lane and time only -- never the key or a visitor.
 function halt(){
  if(halted)return; halted=true;
  clearTimeout(timer);timer=null;clearTimeout(confirmTimer);
  const c=ws;ws=null;confirmed=new Set();c?.close();
  for(const stop of [...streams])stop();
  log(`TickerOwl live upstream 429 at ${new Date().toISOString()}; relay stopped for this process, REST remains`);
 }
 async function ensure(){
  if(!key||ws||connecting||closed||halted||!wanted().length)return connecting;
  let dead=false; // a close frame in the upgrade buffer fires onClose
  // before this promise resolves; believing that socket blocked reconnect
  // forever, because ensure() saw ws set and the timer saw it too
  connecting=connect('wss://stream.coingecko.com/v1',
   {headers:{'x-cg-pro-api-key':key},proxy,onMessage,
    onClose:info=>{dead=true;ws=null;confirmed=new Set();clearTimeout(confirmTimer);
     // The close code/reason used to be dropped here, so a limit close
     // read as a plain drop and reconnected on the backoff.
     if(limitSignal(info)){halt();return}
     if(now()-wsSince>30000)backoff=1000; schedule()}})
   .then(c=>{if(dead)return; // onClose already scheduled the retry
     if(!wanted().length){c.close();return} // everyone left while connecting
     ws=c;wsSince=now();
     if(Number.isFinite(c.clockOffsetMs)&&Math.abs(c.clockOffsetMs)<=15*60000)
       clockOffset=c.clockOffsetMs; // kept for replay after the socket goes
     for(const ident of Object.values(IDENT))
     ws.send(JSON.stringify({command:'subscribe',identifier:ident}));
     // Pings keep the idle timeout fed, so a socket that never confirms
     // any channel would ping forever with no data. Tear that one down.
     // A partial confirm used to be invisible forever: now only the
     // silent channel is asked again, twice, and the channel that
     // answered is never torn down for it. Still silent after that,
     // REST covers that half until the next socket.
     let retries=0;
     const checkConfirm=()=>{
      if(ws!==c)return;
      if(!confirmed.size){ws=null;confirmed=new Set();c.close();schedule();return}
      const missing=Object.values(IDENT).filter(i=>!confirmed.has(i));
      if(!missing.length||retries>=2)return;
      retries++;
      for(const ident of missing)
        ws.send(JSON.stringify({command:'subscribe',identifier:ident}));
      confirmTimer=setTimeout(checkConfirm,confirmMs);confirmTimer.unref?.()};
     confirmTimer=setTimeout(checkConfirm,confirmMs);
     confirmTimer.unref?.()})
   .catch(e=>{ws=null;
    if(e?.status===429){halt();return} // hard stop, see halt()
    schedule()})
   .finally(()=>{connecting=null});
  return connecting;
 }
 // Returns an unsubscribe function, or null when a cap is hit.
 function subscribe(id,ip,send,{admitted=false}={}){
  ip=String(ip||'unknown').slice(0,64);
  if(!admitted&&!admit(id,ip))return null;
  if(!clients.has(id))clients.set(id,new Set());
  const first=!clients.get(id).size;
  clients.get(id).add(send); total++; perIp.set(ip,(perIp.get(ip)||0)+1);
  const slot=last.get(id); // real timestamps, UI shows their age
  // Replay expires with the same two minutes as receipt: last used to be
  // sent however old, and only the client's REST guard usually saved it.
  const fresh=r=>r&&nowUp()-Date.parse(r.at)<=120000;
  if(slot){if(fresh(slot.top))send(slot.top);
   for(const r of slot.pools.values())if(fresh(r))send(r)}
  ensure().then(()=>{if(first){setTokens([id]);watchPools(id)}});
  let done=false;
  return ()=>{if(done)return;done=true;
   clients.get(id)?.delete(send); total--; {const n=(perIp.get(ip)||1)-1;n>0?perIp.set(ip,n):perIp.delete(ip)}
   if(!clients.get(id)?.size){setTokens([id],'unset_tokens');
    const mine=[...poolAsset].filter(([,a])=>a===id).map(([a])=>a);
    for(const a of mine)poolAsset.delete(a); setPools(mine,'unset_pools')}
   if(!wanted().length&&ws){const c=ws;ws=null;confirmed=new Set();c.close()}}; // no watchers, no credits
 }
 // Node http SSE adapter. Returns true when the route was handled. The
 // host adapter passes the client IP it already trusts (behind Clever's
 // load balancer the socket is the balancer, so the per-IP cap must not
 // use it); the socket is only the direct/local fallback.
 function handle(req,res,u,{ip}={}){
  if(u.pathname!=='/api/live')return false;
  const id=u.searchParams.get('asset')||'';
  const site=req.headers?.['sec-fetch-site'];
  if(req.method!=='GET'||!byId.has(id)||!key||halted
     ||(site&&site!=='same-origin'&&site!=='none')){
   // Halted answers 503 before any stream, so a new EventSource errors
   // unopened and the client stays on REST instead of retrying us.
   res.writeHead(!key||halted?503:400,{'content-type':'application/json','cache-control':'no-store'});
   res.end(JSON.stringify({error:'live stream unavailable'}));return true;}
  // Written straight to the socket, never compressed or length-framed:
  // no-transform also tells any proxy in front not to re-encode it, and
  // x-accel-buffering:no asks it not to hold events back.
  // Caps and open rate are decided before any stream bytes: a 200 that
  // closes at once read as a successful open and the client retried
  // every two seconds forever (S3). 429 here errors unopened, and the
  // client answers with a long bounded backoff on REST.
  const clientIp=String(ip||req.socket.remoteAddress||'unknown').slice(0,64);
  if(!admit(id,clientIp)){
   res.writeHead(429,{'content-type':'application/json','cache-control':'no-store','retry-after':'30'});
   res.end(JSON.stringify({error:'live stream busy, REST remains'}));return true;}
  res.socket?.setNoDelay?.(true);
  res.writeHead(200,{'content-type':'text/event-stream',
   'cache-control':'no-store, no-transform',
   connection:'keep-alive','x-accel-buffering':'no','x-content-type-options':'nosniff'});
  // Backpressure: write() answering false used to be ignored, so a
  // stalled phone behind the balancer buffered every trade and ping
  // in this process for the whole 150s stream -- small readings, but
  // unbounded count, times up to 200 clients. Readings are state, not
  // a log (the client paints the latest per pool and never goes
  // backwards), so while the socket is full only the latest reading
  // per slot is kept -- at most the top pool plus eight pools -- and
  // pings are skipped. Drain flushes that latest state once.
  let blocked=false; const pending=new Map();
  const writeRaw=s=>{try{return res.write(s)!==false}catch{return false}};
  const event=r=>'data: '+JSON.stringify(r)+'\n\n';
  function flush(){blocked=false;
   for(const [k,r] of pending){pending.delete(k);
    if(!writeRaw(event(r))){blocked=true;break}}
   if(blocked)res.once?.('drain',flush)}
  const arm=ok=>{if(!ok){blocked=true;res.once?.('drain',flush)}};
  const send=r=>{if(blocked){pending.set(r.kind+':'+r.pool,r);return}
   arm(writeRaw(event(r)))};
  arm(writeRaw(': live\n\n'));
  const off=subscribe(id,clientIp,send,{admitted:true});
  if(!off){res.end();return true}
  const beat=setInterval(()=>{if(!blocked)arm(writeRaw(': ping\n\n'))},heartbeatMs);
  const stop=()=>{streams.delete(stop);pending.clear();clearInterval(beat);clearTimeout(recycle);off();try{res.end()}catch{}};
  // Clever's load balancer fails any request running over 180s (docs,
  // backend timeout), heartbeat or not. End the stream cleanly at 150s
  // instead: the client already reconnects with backoff after an opened
  // stream, gets the last real readings at once, and no request is ever
  // killed mid-flight by the balancer. With other watchers the shared
  // upstream socket is untouched; a sole watcher's socket closes with
  // the stream and reopens on reconnect (pool list still cached).
  const recycle=setTimeout(stop,streamMs);
  streams.add(stop);
  req.on('close',stop);
  return true;
 }
 return {handle,subscribe,stats:()=>({clients:total,tokens:wanted(),
   pools:poolAsset.size,upstream:!!ws,halted}),
  // Ending the streams matters on shutdown: an open SSE response would
  // otherwise keep server.close() waiting until the host SIGKILLs it.
  close:()=>{closed=true;clearTimeout(timer);clearTimeout(confirmTimer);
   for(const stop of [...streams])stop(); ws?.close();ws=null}};
}
