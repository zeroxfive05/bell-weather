// Shared, framework-free product logic. Reusable by a web or native client:
// clients consume the JSON verdict; no API key ever reaches a client.
export const ASSETS=[
 {id:'tsla',symbol:'TSLA',token:'TSLAx',name:'Tesla',type:'stock',mint:'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB',hue:4,blurb:{id:'Mobil listrik dan energi',en:'Electric cars and energy',es:'Coches eléctricos y energía',pt:'Carros elétricos e energia',vi:'Xe điện và năng lượng'}},
 {id:'aapl',symbol:'AAPL',token:'AAPLx',name:'Apple',type:'stock',mint:'XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp',hue:220,blurb:{id:'iPhone, Mac, dan layanan',en:'iPhone, Mac, and services',es:'iPhone, Mac y servicios',pt:'iPhone, Mac e serviços',vi:'iPhone, Mac và các dịch vụ'}},
 {id:'nvda',symbol:'NVDA',token:'NVDAx',name:'NVIDIA',type:'stock',mint:'Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh',hue:105,blurb:{id:'Chip untuk AI',en:'Chips for AI',es:'Chips para IA',pt:'Chips para IA',vi:'Chip dành cho AI'}},
 {id:'googl',symbol:'GOOGL',token:'GOOGLx',name:'Alphabet',type:'stock',mint:'XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN',hue:205,blurb:{id:'Google dan YouTube',en:'Google and YouTube',es:'Google y YouTube',pt:'Google e YouTube',vi:'Google và YouTube'}},
 {id:'amzn',symbol:'AMZN',token:'AMZNx',name:'Amazon',type:'stock',mint:'Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg',hue:32,blurb:{id:'Belanja online dan cloud',en:'Online shopping and cloud',es:'Compras en línea y la nube',pt:'Compras online e nuvem',vi:'Mua sắm trực tuyến và điện toán đám mây'}},
 {id:'mstr',symbol:'MSTR',token:'MSTRx',name:'Strategy',type:'stock',mint:'XsP7xzNPvEHS1m6qfanPUGjNmdnmsLKEoNAnHjdxxyZ',hue:265,blurb:{id:'Perusahaan dengan cadangan Bitcoin besar',en:'Company with a large Bitcoin treasury',es:'Empresa con una gran tesorería de Bitcoin',pt:'Empresa com uma grande tesouraria de Bitcoin',vi:'Công ty nắm giữ lượng lớn Bitcoin'}},
 {id:'spy',symbol:'SPY',token:'SPYx',name:'S&P 500 ETF',type:'etf',mint:'XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W',hue:170,blurb:{id:'500 perusahaan besar AS dalam satu keranjang',en:'500 large US companies in one basket',es:'500 grandes empresas de EE. UU. en una cesta',pt:'500 grandes empresas dos EUA numa cesta',vi:'500 công ty lớn của Mỹ trong một rổ'}},
 {id:'qqq',symbol:'QQQ',token:'QQQx',name:'Nasdaq-100 ETF',type:'etf',mint:'Xs8S1uUs1zvS2p7iwtsG3b6fkhpvmwz4GYU3gWAmWHZ',hue:245,blurb:{id:'100 perusahaan teknologi dan pertumbuhan',en:'100 technology and growth companies',es:'100 empresas de tecnología y crecimiento',pt:'100 empresas de tecnologia e crescimento',vi:'100 công ty công nghệ và tăng trưởng'}},
 {id:'msft',symbol:'MSFT',token:'MSFTx',name:'Microsoft',type:'stock',mint:'XspzcW1PRtgf6Wj92HCiZdjzKCyFekVD8P5Ueh3dRMX',hue:205,blurb:{id:'Windows, cloud, dan AI',en:'Windows, cloud, and AI',es:'Windows, la nube e IA',pt:'Windows, nuvem e IA',vi:'Windows, đám mây và AI'}},
 {id:'meta',symbol:'META',token:'METAx',name:'Meta',type:'stock',mint:'Xsa62P5mvPszXL1krVUnU5ar38bBSVcWAB6fmPCo5Zu',hue:220,blurb:{id:'Facebook, Instagram, dan WhatsApp',en:'Facebook, Instagram, and WhatsApp',es:'Facebook, Instagram y WhatsApp',pt:'Facebook, Instagram e WhatsApp',vi:'Facebook, Instagram và WhatsApp'}},
 {id:'crcl',symbol:'CRCL',token:'CRCLx',name:'Circle',type:'stock',mint:'XsueG8BtpquVJX9LVLLEGuViXUungE6WmK5YZ3p3bd1',hue:190,blurb:{id:'Penerbit stablecoin USDC',en:'Issuer of the USDC stablecoin',es:'Emisor de la stablecoin USDC',pt:'Emissora da stablecoin USDC',vi:'Nhà phát hành stablecoin USDC'}},
 {id:'coin',symbol:'COIN',token:'COINx',name:'Coinbase',type:'stock',mint:'Xs7ZdzSHLU9ftNJsii5fCeJhoRWSC32SQGzGQtePxNu',hue:225,blurb:{id:'Bursa crypto AS',en:'US crypto exchange',es:'Bolsa de criptomonedas de EE. UU.',pt:'Corretora de cripto dos EUA',vi:'Sàn giao dịch tiền mã hóa của Mỹ'}},
 {id:'gld',symbol:'GLD',token:'GLDx',name:'SPDR Gold Shares',type:'etf',mint:'Xsv9hRk1z5ystj9MhnA7Lq4vjSsLwzL2nxrwmwtD3re',hue:45,blurb:{id:'ETF emas AS',en:'US gold ETF',es:'ETF de oro de EE. UU.',pt:'ETF de ouro dos EUA',vi:'ETF vàng của Mỹ'}},
];
// Catalog note: US stocks/ETFs only, so the New York session check stays
// truthful. MSFT/META/CRCL/COIN/GLD pools were verified live on public
// GeckoTerminal 2026-12-12 (6-9 eligible pools each); thinner or non-US
// listings are deliberately not padded in.
export const num=v=>{const n=Number(v);return Number.isFinite(n)?n:null};
// Scheduled NYSE full closures and 13:00 early closes. This deliberately
// covers only the published 2026-2028 calendar; unscheduled halts/closures
// and years outside that range are reported as not covered, not guessed.
export const NYSE_HOLIDAYS=new Set([
 '2026-01-01','2026-01-19','2026-02-16','2026-04-03','2026-05-25','2026-06-19','2026-07-03','2026-09-07','2026-11-26','2026-12-25',
 '2027-01-01','2027-01-18','2027-02-15','2027-03-26','2027-05-31','2027-06-18','2027-07-05','2027-09-06','2027-11-25','2027-12-24',
 '2028-01-17','2028-02-21','2028-04-14','2028-05-29','2028-06-19','2028-07-04','2028-09-04','2028-11-23','2028-12-25']);
export const NYSE_EARLY_CLOSES=new Set(['2026-11-27','2026-12-24','2027-11-26','2028-07-03','2028-11-24']);
function nyParts(now){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]));
 return {...p,year:+p.year,month:+p.month,day:+p.day,hour:+p.hour%24,minute:+p.minute,second:+p.second};
}
// Convert a New York wall-clock time to UTC without a timezone dependency,
// by measuring the zone offset at the candidate instant (DST-safe for the
// 09:30/13:00/16:00 session times used here).
function nyToUtc(y,mo,d,h,mi){
 let utc=Date.UTC(y,mo-1,d,h,mi);
 for(let i=0;i<2;i++){const p=nyParts(new Date(utc));
  const seen=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute);
  utc+=Date.UTC(y,mo-1,d,h,mi)-seen;}
 return new Date(utc);
}
function sessionOn(y,mo,d){
 const date=`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
 const dow=new Date(Date.UTC(y,mo-1,d)).getUTCDay();
 if(dow===0||dow===6||NYSE_HOLIDAYS.has(date)) return null;
 const early=NYSE_EARLY_CLOSES.has(date);
 return {openAt:nyToUtc(y,mo,d,9,30),closeAt:nyToUtc(y,mo,d,early?13:16,0),early};
}
export function nextMarketEvent(now=new Date()){
 const p=nyParts(now);
 for(let add=0;add<14;add++){
  const base=new Date(Date.UTC(p.year,p.month-1,p.day+add));
  const ses=sessionOn(base.getUTCFullYear(),base.getUTCMonth()+1,base.getUTCDate());
  if(!ses) continue;
  if(now<ses.openAt) return {kind:'open',at:ses.openAt.toISOString(),inMinutes:Math.max(0,Math.round((ses.openAt-now)/60000))};
  if(now<ses.closeAt) return {kind:'close',at:ses.closeAt.toISOString(),inMinutes:Math.max(0,Math.round((ses.closeAt-now)/60000))};
 }
 return null;
}
// Event instants travel as UTC ISO strings; they must be rendered in New
// York time, never the viewer's (or a headless browser's UTC) zone. ET is
// the generic label, correct in both EST and EDT.
export function formatNewYorkEvent(at,locale='en-US'){
 return new Date(at).toLocaleString(locale,{timeZone:'America/New_York',weekday:'short',hour:'2-digit',minute:'2-digit'})+' ET';
}
// DEX names arrive with mechanism jargon ("Raydium (CLMM)"); a beginner
// needs the place, not the engine type.
export function plainDexName(name){
 return String(name??'').replace(/\s*\(?(CLMM|AMM|DLMM|CPMM)\)?/gi,'').replace(/\s{2,}/g,' ').trim();
}
export function marketStatus(now=new Date()){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]));
 const date=`${p.year}-${p.month}-${p.day}`, mins=Number(p.hour)*60+Number(p.minute);
 const weekday=!['Sat','Sun'].includes(p.weekday), holiday=NYSE_HOLIDAYS.has(date), earlyClose=NYSE_EARLY_CLOSES.has(date);
 const calendarCovered=Number(p.year)>=2026&&Number(p.year)<=2028;
 const closeMinutes=earlyClose?780:960;
 const open=weekday&&!holiday&&mins>=570&&mins<closeMinutes;
 return {open,date,weekday:p.weekday,newYorkTime:`${p.hour}:${p.minute}`,regularHours:'09:30–16:00 America/New_York',holiday,earlyClose,closeTime:earlyClose?'13:00':'16:00',holidaysIncluded:calendarCovered,calendarCoverage:'scheduled NYSE holidays and early closes, 2026-2028; unscheduled closures excluded',nextEvent:nextMarketEvent(now)};
}
export function summarizePools(pools,referencePrice=null,market=marketStatus()){
 const clean=pools.filter(p=>p.price>0&&p.reserve>=1000).sort((a,b)=>b.reserve-a.reserve).slice(0,8);
 // Curation gate: a real mint and price are not enough — the main Solana
 // pool must hold at least $10k, or the asset is shown as unavailable
 // rather than given a confident-looking light.
 if(clean[0]&&clean[0].reserve<10000) return null;
 if(!clean.length) return null;
 const totalReserve=clean.reduce((s,p)=>s+p.reserve,0);
 const weighted=clean.reduce((s,p)=>s+p.price*p.reserve,0)/totalReserve;
 const main=clean[0], prices=clean.map(p=>p.price);
 const spreadPct=(Math.max(...prices)-Math.min(...prices))/weighted*100;
 const ref=referencePrice>0?referencePrice:weighted;
 const deviationPct=(main.price-ref)/ref*100;
 const volume24h=clean.reduce((s,p)=>s+(p.volume24h||0),0);
 // Bell Weather's own transparent rules — not CoinGecko fields and not investment advice.
 let points=0; const reasons=[];
 if(Math.abs(deviationPct)<=.35){points+=2;reasons.push('price_close')}else if(Math.abs(deviationPct)<=1){points+=1;reasons.push('price_watch')}else reasons.push('price_far');
 if(main.reserve>=500000){points+=2;reasons.push('liquidity_deep')}else if(main.reserve>=100000){points+=1;reasons.push('liquidity_ok')}else reasons.push('liquidity_thin');
 if(spreadPct<=.75){points+=2;reasons.push('pools_agree')}else if(spreadPct<=2){points+=1;reasons.push('pools_mixed')}else reasons.push('pools_disagree');
 if(market.open){points+=1;reasons.push('market_open')}else reasons.push('market_closed');
 const verdict=points>=6?'calm':points>=4?'careful':'wait';
 // The seven points, one row each, so the UI can show exactly what passed.
 const checks=[
  {id:'price_near',pass:Math.abs(deviationPct)<=1},
  {id:'price_tight',pass:Math.abs(deviationPct)<=.35},
  {id:'liquidity_present',pass:main.reserve>=100000},
  {id:'liquidity_deep_check',pass:main.reserve>=500000},
  {id:'pools_close',pass:spreadPct<=2},
  {id:'pools_tight',pass:spreadPct<=.75},
  {id:'market_open_check',pass:!!market.open}];
 const best=[...clean].sort((a,b)=>a.price-b.price)[0];
 const worst=[...clean].sort((a,b)=>b.price-a.price)[0];
 return {main,pools:clean,poolsIndexed:pools.length,poolsEligible:pools.filter(p=>p.price>0&&p.reserve>=1000).length,checks,
  bestPool:best,worstPool:worst,bestVsMainUsd:main.price-best.price,poolRangeUsd:worst.price-best.price,
  afterHours:market.open?null:{premiumPct:deviationPct,premiumUsd:main.price-ref},weightedPrice:weighted,referencePrice:ref,referenceKind:referencePrice>0?'coingecko_rwa_aggregate':'solana_liquidity_weighted',deviationPct,spreadPct,totalReserve,volume24h,points,maxPoints:7,verdict,reasons};
}
// Custom simulator amounts have no product cap, like an exchange amount
// field. The only ceiling is what a JS number can represent safely.
// Locale grouping/decimal marks are honoured: id-ID "20.00000" and
// "2.000.000,50", en-US "2,000,000.50". Returns null for empty, zero,
// negative, malformed, Infinity, or values past Number.MAX_SAFE_INTEGER.
export function parseCustomAmount(raw,locale='en-US'){
 let v=String(raw??'').trim().replace(/^\$\s*/,'').replace(/[\s\u00a0\u202f]/g,'');
 if(!v||!/^[0-9.,]+$/.test(v)||!/[0-9]/.test(v)) return null;
 const parts=new Intl.NumberFormat(locale).formatToParts(12345.6);
 const dec=parts.find(p=>p.type==='decimal')?.value||'.';
 const grp=parts.find(p=>p.type==='group')?.value||',';
 if(v.includes(dec)&&v.includes(grp)){
  const d=v.lastIndexOf(dec),g=v.lastIndexOf(grp);
  const decimal=d>g?dec:grp, group=decimal===dec?grp:dec;
  v=v.split(group).join('');
  if(v.split(decimal).length>2) return null;
  v=v.replace(decimal,'.');
 } else if(v.includes(grp)){
  const bits=v.split(grp);if(bits.length>2&&!bits.slice(1).every(b=>b.length===3))return null;v=bits.join('');
 } else if(v.includes(dec)){
  const bits=v.split(dec);
  if(bits.length>2){
   // Repeated marks in valid 3-digit groups are grouping typed the other way.
   if(!bits.slice(1).every(b=>b.length===3)) return null;
   v=bits.join('');
  } else v=bits.join('.');
 }
 if(!/^[0-9]+(\.[0-9]*)?$|^\.[0-9]+$/.test(v)) return null;
 const n=Number(v);
 return Number.isFinite(n)&&n>0&&n<=Number.MAX_SAFE_INTEGER?n:null;
}
export function sizePressure(amount,reserve){ if(!(amount>0&&reserve>0))return null; return amount/(reserve/2+amount)*100; }
export function median(values){
 const clean=values.filter(v=>Number.isFinite(v)&&v>0).sort((a,b)=>a-b);
 if(!clean.length) return null;
 const mid=Math.floor(clean.length/2);
 return clean.length%2?clean[mid]:(clean[mid-1]+clean[mid])/2;
}
// CoinGecko RWA tickers span many venues and chains. Drop the rows CoinGecko
// itself flags as anomalies or stale, plus anything wildly away from the
// aggregated token price (broken pairs), then take the median so one venue
// cannot move the comparison.
export function summarizeVenues(tickers,aggregatePrice=null){
 const rows=Array.isArray(tickers)?tickers:[];
 const live=rows.filter(t=>!t.is_anomaly&&!t.is_stale&&num(t.converted_last?.usd)>0)
  .filter(t=>!(aggregatePrice>0)||(t.converted_last.usd>aggregatePrice*.5&&t.converted_last.usd<aggregatePrice*1.5));
 const medianPrice=median(live.map(t=>num(t.converted_last.usd)));
 if(!medianPrice) return null;
 const spreads=live.map(t=>num(t.bid_ask_spread_percentage)).filter(v=>v!=null&&v>=0);
 return {venues:live.length,venuesTotal:rows.length,medianPrice,
  medianSpreadPct:spreads.length?median(spreads.map(v=>v||0.000001)):null,
  volume24hUsd:live.reduce((s,t)=>s+(num(t.converted_volume?.usd)||0),0)};
}
// 30-day aggregated token chart: where today's price sits inside the range.
// Descriptive only — a position in a past range is not a forecast.
export function summarizeChart(prices){
 const clean=(Array.isArray(prices)?prices:[]).filter(p=>Array.isArray(p)&&num(p[1])>0);
 if(clean.length<8) return null; // dense real history only; never an empty-looking chart
 const values=clean.map(p=>num(p[1])), low=Math.min(...values), high=Math.max(...values);
 const first=values[0], last=values.at(-1), step=Math.max(1,Math.floor(clean.length/240));
 return {points:clean.filter((_,i)=>i%step===0||i===clean.length-1).map(p=>[p[0],num(p[1])]),
  low,high,low30d:low,high30d:high,lastPrice:last,pointCount:clean.length,
  changePct:(last-first)/first*100,change30dPct:(last-first)/first*100,
  rangePositionPct:high>low?(last-low)/(high-low)*100:50,
  from:new Date(clean[0][0]).toISOString(),to:new Date(clean.at(-1)[0]).toISOString()};
}
// Official GeckoTerminal pool page, only for a plausible Solana base58 address.
export function geckoTerminalPoolUrl(address){
 const a=String(address??'');
 return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a)?`https://www.geckoterminal.com/solana/pools/${a}`:null;
}

// Daily-return loop, deliberately local and descriptive. A snapshot is the
// visitor's own previous Bell Weather reading (verdict, score and main-pool
// USD price), never a forecast or a server-side user record. Comparisons need
// a four-hour gap so a two-minute auto-refresh cannot manufacture a "change";
// after a comparison is shown the caller stores the fresh snapshot as the
// next baseline while keeping the old one in memory for that visit.
export const DAILY_GAP_MS=4*60*60*1000;
export const DEFAULT_DAILY_IDS=['tsla','nvda','spy'];
const VERDICTS=new Set(['calm','careful','wait']);
export function dailyAssetIds(watchIds,assets){
 const known=new Set((assets||[]).map(a=>a.id));
 const watched=[...new Set(Array.isArray(watchIds)?watchIds:[])].filter(id=>known.has(id));
 return watched.length?watched:DEFAULT_DAILY_IDS.filter(id=>known.has(id));
}
export function makeDailySnapshot(assets,at=Date.now()){
 const rows={};
 for(const a of assets||[]){const s=a.summary;
  if(s&&VERDICTS.has(s.verdict)&&Number.isFinite(s.points)&&s.main?.price>0)
   rows[a.id]={verdict:s.verdict,points:s.points,price:s.main.price};}
 return {version:1,at:Number(at),assets:rows};
}
export function validDailySnapshot(value){
 if(!value||value.version!==1||!Number.isFinite(value.at)||!value.assets||typeof value.assets!=='object')return null;
 const assets={};
 for(const [id,r] of Object.entries(value.assets))
  if(/^[a-z]{2,8}$/.test(id)&&r&&VERDICTS.has(r.verdict)&&Number.isFinite(r.points)&&r.price>0)
   assets[id]={verdict:r.verdict,points:r.points,price:r.price};
 return Object.keys(assets).length?{version:1,at:value.at,assets}:null;
}
export function compareDailySnapshot(snapshot,assets,ids,at=Date.now()){
 const base=validDailySnapshot(snapshot);
 if(!base)return {state:'first',baseline:null,elapsedMs:null,rows:[]};
 const elapsedMs=Number(at)-base.at;
 if(!(elapsedMs>=DAILY_GAP_MS))return {state:'tooSoon',baseline:base,elapsedMs:Math.max(0,elapsedMs),rows:[]};
 const byId=new Map((assets||[]).map(a=>[a.id,a]));
 const rows=(ids||[]).flatMap(id=>{const a=byId.get(id),s=a?.summary,old=base.assets[id];
  if(!a||!s||!old||!(s.main?.price>0))return [];
  return [{id,asset:a,before:old,now:{verdict:s.verdict,points:s.points,price:s.main.price},
   verdictChanged:old.verdict!==s.verdict,pointsDelta:s.points-old.points,
   pricePct:(s.main.price-old.price)/old.price*100}];});
 return {state:'ready',baseline:base,elapsedMs,rows};
}
