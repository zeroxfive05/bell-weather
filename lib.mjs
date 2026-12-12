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
 {id:'slv',symbol:'SLV',token:'SLVx',name:'iShares Silver Trust',type:'etf',mint:'XsxAd6okt8y1RRK6gNg7iJaqiWNiq5Md5EDf3ZrF2dm',hue:210,blurb:{id:'ETF perak AS — pool Solana sangat tipis',en:'US silver ETF — very thin Solana pools',es:'ETF de plata de EE. UU.: pools de Solana muy finos',pt:'ETF de prata dos EUA — pools da Solana muito finas',vi:'ETF bạc của Mỹ — pool Solana rất mỏng'}},
 {id:'gld',symbol:'GLD',token:'GLDx',name:'SPDR Gold Shares',type:'etf',mint:'Xsv9hRk1z5ystj9MhnA7Lq4vjSsLwzL2nxrwmwtD3re',hue:45,blurb:{id:'ETF emas AS',en:'US gold ETF',es:'ETF de oro de EE. UU.',pt:'ETF de ouro dos EUA',vi:'ETF vàng của Mỹ'}},
 {id:'spcx',symbol:'SPCX',token:'SPCXx',name:'SpaceX',type:'stock',mint:'Xs3oZwbHvqis4NYcf4YKWmEia2eC84wSiVrcYcTqpH8',hue:215,blurb:{id:'Roket dan Starlink',en:'Rockets and Starlink',es:'Cohetes y Starlink',pt:'Foguetes e Starlink',vi:'Tên lửa và Starlink'}},
 {id:'gme',symbol:'GME',token:'GMEx',name:'GameStop',type:'stock',mint:'Xsf9mBktVB9BSU5kf4nHxPq5hCBJ2j2ui3ecFGxPRGc',hue:0,blurb:{id:'Toko game AS',en:'US game retailer',es:'Tienda de videojuegos de EE. UU.',pt:'Loja de games dos EUA',vi:'Nhà bán lẻ game Mỹ'}},
 {id:'hood',symbol:'HOOD',token:'HOODx',name:'Robinhood',type:'stock',mint:'XsvNBAYkrDRNhA7wPHQfX3ZUXZyZLdnCQDfHZ56bzpg',hue:95,blurb:{id:'Aplikasi investasi AS',en:'US investing app',es:'App de inversión de EE. UU.',pt:'App de investimentos dos EUA',vi:'Ứng dụng đầu tư Mỹ'}},
 {id:'mcd',symbol:'MCD',token:'MCDx',name:"McDonald's",type:'stock',mint:'XsqE9cRRpzxcGKDXj1BJ7Xmg4GRhZoyY1KpmGSxAWT2',hue:45,blurb:{id:'Restoran cepat saji',en:'Fast-food restaurants',es:'Restaurantes de comida rápida',pt:'Restaurantes fast-food',vi:'Nhà hàng thức ăn nhanh'}},
 {id:'avgo',symbol:'AVGO',token:'AVGOx',name:'Broadcom',type:'stock',mint:'XsgSaSvNSqLTtFuyWPBhK9196Xb9Bbdyjj4fH3cPJGo',hue:350,blurb:{id:'Chip dan perangkat lunak',en:'Chips and software',es:'Chips y software',pt:'Chips e software',vi:'Chip và phần mềm'}},
 {id:'pltr',symbol:'PLTR',token:'PLTRx',name:'Palantir',type:'stock',mint:'XsoBhf2ufR8fTyNSjqfU71DYGaE6Z3SUGAidpzriAA4',hue:230,blurb:{id:'Perangkat lunak data dan AI',en:'Data and AI software',es:'Software de datos e IA',pt:'Software de dados e IA',vi:'Phần mềm dữ liệu và AI'}},
];
// Catalog note: US stocks/ETFs only, so the New York session check stays
// truthful. MSFT/META/CRCL/COIN/GLD pools were verified live on public
// GeckoTerminal 2026-12-12 (6-9 eligible pools each); SLVx is monitored despite a ~$3k main pool
// (very-thin badge, honest light); empty pools and incoherent data stay out.
export const num=v=>{if(v==null||v==='')return null;const n=Number(v);return Number.isFinite(n)?n:null};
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
 // This is a monitor, not a place to buy: a curated asset whose main pool
 // is under $10k (SLVx, about $3k on 2026-12-12) stays visible with a
 // very-thin flag and whatever honest light the rules give it. Pools under
 // $1k are still dropped, so an empty/$0 asset has no summary at all.
 if(!clean.length) return null;
 const totalReserve=clean.reduce((s,p)=>s+p.reserve,0);
 const weighted=clean.reduce((s,p)=>s+p.price*p.reserve,0)/totalReserve;
 const main=clean[0], prices=clean.map(p=>p.price);
 const spreadPct=(Math.max(...prices)-Math.min(...prices))/weighted*100;
 const ref=referencePrice>0?referencePrice:weighted;
 const deviationPct=(main.price-ref)/ref*100;
 const volume24h=clean.reduce((s,p)=>s+(p.volume24h||0),0);
 // TickerOwl's own transparent rules — not CoinGecko fields and not investment advice.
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
  afterHours:market.open?null:{premiumPct:deviationPct,premiumUsd:main.price-ref},weightedPrice:weighted,referencePrice:ref,referenceKind:referencePrice>0?'coingecko_rwa_aggregate':'solana_liquidity_weighted',deviationPct,spreadPct,totalReserve,volume24h,points,maxPoints:7,verdict,reasons,veryThin:main.reserve<10000};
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
// Exact inverse of sizePressure at the existing 0.5% 'light' threshold:
// the size up to which pressure in that one pool stays light. A pool
// condition, not a quote or a recommendation.
export function lightSizeLimit(reserve,pct=.5){ if(!(reserve>0&&pct>0&&pct<100))return null; return pct/(100-pct)*reserve/2; }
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
export function summarizeChart(prices,volumes=[],minPoints=8){
 const clean=(Array.isArray(prices)?prices:[]).filter(p=>Array.isArray(p)&&num(p[1])>0);
 if(clean.length<minPoints) return null; // dense real history only; never an empty-looking chart
 // tokenized_total_volumes is the rolling 24h volume at each timestamp,
 // documented in the same market_chart response. Matched by timestamp,
 // never invented: a point without a volume row simply carries null.
 const vol=new Map((Array.isArray(volumes)?volumes:[]).filter(p=>Array.isArray(p)&&num(p[1])>=0).map(p=>[p[0],num(p[1])]));
 const values=clean.map(p=>num(p[1])), low=Math.min(...values), high=Math.max(...values);
 const first=values[0], last=values.at(-1), step=Math.max(1,Math.floor(clean.length/240));
 return {points:clean.filter((_,i)=>i%step===0||i===clean.length-1).map(p=>[p[0],num(p[1]),vol.get(p[0])??null]),
  hasVolume:clean.some(p=>vol.get(p[0])>0),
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
// visitor's own previous TickerOwl reading (verdict, score and main-pool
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

// Simulator input display: converted amounts must not expose float noise.
// Zero-decimal currencies (IDR/JPY/VND) are whole units; ordinary fiat is
// cents; only sub-unit amounts and SOL keep extra places so small custom
// amounts stay usable. Internal USD math is untouched.
export function formatCurrencyInput(value,currency='USD',locale='en-US'){
 const v=Number(value);if(!Number.isFinite(v))return '';
 const zero=['IDR','JPY','VND','KRW','CLP','HUF','TWD','UGX'].includes(currency), a=Math.abs(v);
 // Magnitude rules so BTC/XAU keep real digits and SATS/VND stay whole:
 const digits=zero||a>=10000?0:a>=1000?2:a>=1?4:a>=0.0001?8:12;
 return v.toLocaleString(locale,{maximumFractionDigits:digits});
}
// Display prices in non-fiat units (USDC/SOL/BTC/XAU...), one rule in every
// table and detail: at or above one unit always two decimals, so a column
// never mixes 45.2641 with 127.89 and 271.7; below one unit four significant
// digits so DOGE/BTC equivalents stay real; very large counts (SATS) are
// whole. Fiat keeps Intl currency digits (USD 2, IDR/JPY 0) in the caller.
export function formatDisplayAmount(value,locale='en-US',digits){
 const v=Number(value);if(!Number.isFinite(v))return '';
 const a=Math.abs(v);
 if(digits===0) return v.toLocaleString(locale,{minimumFractionDigits:0,maximumFractionDigits:0});
 if(a>0&&a<1) return new Intl.NumberFormat(locale,{minimumSignificantDigits:4,maximumSignificantDigits:4}).format(v);
 const d=a>=100000?0:2;
 return v.toLocaleString(locale,{minimumFractionDigits:d,maximumFractionDigits:d});
}
// Countdown units in the five UI languages (not English d/h/m everywhere).
const COUNTDOWN_UNITS={en:['d','h','m'],id:['hari','jam','mnt'],es:['d','h','min'],pt:['d','h','min'],vi:['ngày','giờ','phút']};
export function formatCountdown(mins,lang='en'){
 if(mins==null||!Number.isFinite(Number(mins)))return '';
 const total=Math.max(0,Math.round(Number(mins))),d=Math.floor(total/1440),h=Math.floor(total%1440/60),m=total%60;
 const [du,hu,mu]=COUNTDOWN_UNITS[lang]||COUNTDOWN_UNITS.en;
 const part=(n,u)=>u.length>1?`${n} ${u}`:`${n}${u}`;
 return [d?part(d,du):'',h?part(h,hu):'',(m||(!d&&!h))?part(m,mu):''].filter(Boolean).join(' ');
}

// Read-only public wallet check. An address is accepted only if it is
// base58 and decodes to exactly 32 bytes; no connect, no signature, and
// the caller must not store it.
export function validSolanaAddress(value){
 const a=String(value??'').trim();
 if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a))return null;
 const alpha='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
 let n=0n;for(const c of a)n=n*58n+BigInt(alpha.indexOf(c));
 let bytes=0;for(let x=n;x>0n;x>>=8n)bytes++;
 const leading=a.length-a.replace(/^1+/,'').length;
 return leading+bytes===32?a:null;
}
// Honest sell/exit math for ONE balanced pool, constant-product, before
// fees: quote side is about reserve/2, so selling paper value V returns
// roughly Q*V/(Q+V) from that pool alone. Not a quote; routers may split.
export function exitEstimate(balance,price,reserve){
 if(!(balance>0&&price>0&&reserve>0))return null;
 const paper=balance*price,q=reserve/2,rough=q*paper/(q+paper);
 return {paper,rough,haircutPct:(1-rough/paper)*100,pressurePct:paper/(q+paper)*100};
}

// CoinGecko onchain token OHLCV: [unix seconds, open, high, low, close,
// volume] from the token's most liquid pool. Volume here IS per-interval
// (unlike market_chart's rolling 24h figure). Rows arrive newest-first and
// intervals without swaps are skipped upstream; we sort, validate and keep
// the gaps honest instead of filling them.
export function summarizeCandles(rows,minCandles=8){
 const seen=new Map();
 for(const r of Array.isArray(rows)?rows:[]){
  if(!Array.isArray(r)||r.length<6)continue;
  const [ts,o,h,l,c,v]=r.map(num);
  if(!(ts>0&&o>0&&h>0&&l>0&&c>0&&v>=0&&h>=l&&h>=Math.max(o,c)*0.999999&&l<=Math.min(o,c)*1.000001))continue;
  seen.set(ts,[ts*1000,o,h,l,c,v]);
 }
 const candles=[...seen.values()].sort((a,b)=>a[0]-b[0]);
 if(candles.length<minCandles)return null;
 return {candles,pointCount:candles.length,lastPrice:candles.at(-1)[4],
  high:Math.max(...candles.map(c=>c[2])),low:Math.min(...candles.map(c=>c[3])),
  changePct:(candles.at(-1)[4]-candles[0][1])/candles[0][1]*100,
  from:new Date(candles[0][0]).toISOString(),to:new Date(candles.at(-1)[0]).toISOString()};
}
export function movingAverage(values,period){
 if(!Array.isArray(values)||period<2||values.length<period)return values.map(()=>null);
 let sum=0;return values.map((v,i)=>{sum+=v;if(i>=period)sum-=values[i-period];return i>=period-1?sum/period:null});
}

// Optional analysis indicators, computed here from real OHLCV only.
// Sparse data returns nulls; the UI disables what it cannot support.
// Descriptive math, never a buy/sell signal.
export function ema(values,period){
 if(!Array.isArray(values)||values.length<period)return (values||[]).map(()=>null);
 const k=2/(period+1);let prev=values.slice(0,period).reduce((a,b)=>a+b,0)/period;
 return values.map((v,i)=>{if(i<period-1)return null;if(i===period-1)return prev;prev=v*k+prev*(1-k);return prev});}
export function rsi(values,period=14){
 if(!Array.isArray(values)||values.length<=period)return (values||[]).map(()=>null);
 let gain=0,loss=0;
 for(let i=1;i<=period;i++){const d=values[i]-values[i-1];gain+=Math.max(d,0);loss+=Math.max(-d,0)}
 gain/=period;loss/=period;
 return values.map((v,i)=>{if(i<period)return null;
  if(i>period){const d=v-values[i-1];gain=(gain*(period-1)+Math.max(d,0))/period;loss=(loss*(period-1)+Math.max(-d,0))/period}
  return loss===0?100:100-100/(1+gain/loss)});}
export function macd(values){
 const f=ema(values,12),sl=ema(values,26);
 const line=values.map((_,i)=>f[i]!=null&&sl[i]!=null?f[i]-sl[i]:null);
 const valid=line.filter(v=>v!=null),sig=ema(valid,9);let j=0;
 const signal=line.map(v=>v==null?null:sig[j++]);
 return {line,signal};}
export function bollinger(values,period=20,mult=2){
 const ma=movingAverage(values,period);
 const band=sign=>values.map((_,i)=>{if(ma[i]==null)return null;
  const w=values.slice(i-period+1,i+1),sd=Math.sqrt(w.reduce((a,v)=>a+(v-ma[i])**2,0)/period);
  return ma[i]+sign*mult*sd});
 return {upper:band(1),lower:band(-1)};}
export function vwap(candles){let pv=0,vv=0;
 return (candles||[]).map(c=>{const vol=Number(c[5])||0;pv+=(c[2]+c[3]+c[4])/3*vol;vv+=vol;return vv>0?pv/vv:null});}

// Market agenda from official sources only, checked 2026-12-12:
// - FOMC: federalreserve.gov/monetarypolicy/fomccalendars.htm plus the
//   2026-11-12 revised tentative 2027 schedule. Policy decisions on the
//   second meeting day, statements released 14:00 ET (2026 statements).
//   Every future date is tentative until confirmed at the preceding
//   meeting. The 2027-10-26/27 strategy meeting has no policy decision,
//   so it is not listed as one. Coverage: through 2028-01-26.
// - CPI: bls.gov/schedule/news_release/cpi.htm, 08:30 ET, releases
//   2027-01-13 .. 2027-12-10.
// - Employment Situation: bls.gov/schedule/news_release/empsit.htm,
//   08:30 ET, releases 2027-01-08 .. 2027-12-03.
// - NYSE holidays/early closes: the 2026-2028 table above.
// No forecast/actual/previous numbers and no prediction: dates only.
export const AGENDA_SOURCES={
 fomc:'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',
 cpi:'https://www.bls.gov/schedule/news_release/cpi.htm',
 nfp:'https://www.bls.gov/schedule/news_release/empsit.htm'};
const FOMC_DECISIONS=['2027-01-27','2027-03-17','2027-04-28','2027-06-09','2027-07-28','2027-09-15','2027-11-17','2028-01-26'];
const CPI_RELEASES=['2027-01-13','2027-02-11','2027-03-10','2027-04-13','2027-05-12','2027-06-10','2027-07-14','2027-08-11','2027-09-14','2027-10-14','2027-11-10','2027-12-10'];
const NFP_RELEASES=['2027-01-08','2027-02-05','2027-03-05','2027-04-02','2027-05-07','2027-06-04','2027-07-02','2027-08-06','2027-09-03','2027-10-08','2027-11-05','2027-12-03'];
export function upcomingAgenda(now=new Date(),limit=6){
 const at=(date,h,mi)=>{const [y,mo,d]=date.split('-').map(Number);return nyToUtc(y,mo,d,h,mi)};
 const events=[
  ...FOMC_DECISIONS.map(date=>({kind:'fomc',date,at:at(date,14,0),et:'14:00',tentative:true,source:AGENDA_SOURCES.fomc})),
  ...CPI_RELEASES.map(date=>({kind:'cpi',date,at:at(date,8,30),et:'08:30',source:AGENDA_SOURCES.cpi})),
  ...NFP_RELEASES.map(date=>({kind:'nfp',date,at:at(date,8,30),et:'08:30',source:AGENDA_SOURCES.nfp})),
  ...[...NYSE_HOLIDAYS].map(date=>({kind:'holiday',date,at:at(date,0,0),et:null})),
  ...[...NYSE_EARLY_CLOSES].map(date=>({kind:'early',date,at:at(date,13,0),et:'13:00'}))];
 return events.filter(e=>e.at>now).sort((a,b)=>a.at-b.at).slice(0,limit)
  .map(e=>({...e,at:e.at.toISOString(),inMinutes:Math.max(0,Math.round((e.at-now)/60000))}));
}

// Most recent scheduled NYSE close at or before `now` (holidays and early
// closes honoured), or null outside the covered calendar window.
export function lastSessionClose(now=new Date()){
 const p=nyParts(now);
 for(let back=0;back<14;back++){
  const base=new Date(Date.UTC(p.year,p.month-1,p.day-back));
  const ses=sessionOn(base.getUTCFullYear(),base.getUTCMonth()+1,base.getUTCDate());
  if(ses&&ses.closeAt<=now) return ses.closeAt;
 }
 return null;
}
// "Weekend drift", descriptive and evidence-bound: CoinGecko's combined
// token price at the real history point nearest the last scheduled US
// close versus the latest real point. No Friday price is invented — if no
// point sits within four hours of that close (30-day history is hourly,
// downsampled), or the market is open, there is no line at all. The actual
// point timestamp travels with the result so the UI can label it exactly.
export function sinceLastCloseDrift(points,now=new Date()){
 if(marketStatus(now).open) return null;
 const close=lastSessionClose(now); if(!close) return null;
 const clean=(Array.isArray(points)?points:[]).filter(q=>Array.isArray(q)&&Number.isFinite(q[0])&&q[1]>0)
  .sort((a,b)=>a[0]-b[0]);
 if(clean.length<2) return null;
 const near=clean.reduce((best,q)=>Math.abs(q[0]-close)<Math.abs(best[0]-close)?q:best,clean[0]);
 if(Math.abs(near[0]-close)>4*3600000) return null;
 const last=clean.at(-1);
 if(last[0]<=near[0]) return null;
 return {closeAt:close.toISOString(),pointAt:new Date(near[0]).toISOString(),
  lastAt:new Date(last[0]).toISOString(),closePrice:near[1],lastPrice:last[1],
  driftPct:(last[1]-near[1])/near[1]*100};
}
// Cheapest-to-dearest pool gap translated into paper dollars on $1,000 of
// tokens at the cheapest shown price. Arithmetic only, never a quote.
export function poolGapPer1000(summary){
 if(!(summary?.bestPool?.price>0)||!(summary.poolRangeUsd>=0)) return null;
 return 1000*summary.poolRangeUsd/summary.bestPool.price;
}

// Ask Owl is a data lookup, not an LLM: a typed question is matched against
// the assets/coins actually loaded and a fixed topic list (English and
// Indonesian keywords, plus the obvious Spanish/Portuguese/Vietnamese
// words). No match means the UI says so; nothing is ever generated.
export function normalizeAsk(v){
 return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .toLocaleLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
const ASK_TOPICS=[
 ['prediction',['prediksi','forecast','predict','besok','tomorrow','minggu depan','next week','akan naik','akan turun','will it','should i buy','beli sekarang','jual sekarang','target harga','price target','prediccion','previsao','du doan']],
 ['news',['berita','news','headline','kabar','noticias','noticia','manchete','tin tuc','tin']],
 ['fear',['fear','greed','takut','serakah','miedo','codicia','medo','ganancia','tham lam','so hai','sentimen','sentiment']],
 ['agenda',['agenda','fomc','cpi','nfp','jadwal','kalender','calendar','calendario','lich','inflasi','inflation','suku bunga','rate decision','jobs report','pekerjaan']],
 ['gold',['emas','gold','xau','oro','ouro','vang']],
 ['fx',['kurs','forex','exchange rate','mata uang','currency','rupiah','dolar','dollar','euro','yen','idr','moneda','moeda','ty gia']],
 ['thin',['tipis','thin','thinnest','likuiditas','liquidity','fino','fina','mong','pool kecil','smallest pool']],
 ['drift',['drift','melenceng','setelah tutup','after hours','after close','bursa tutup','market closed','desvio','lech']],
 ['gap',['selisih','gap','brecha','diferenca','chenh lech','spread pool','pool gap']],
 ['trending',['trending','tren','tendencia','thinh hanh','paling dicari','most searched']],
 ['gainers',['gainer','naik tertinggi','paling naik','top naik','subidas','altas','tang manh','risers']],
 ['losers',['loser','turun terdalam','paling turun','caidas','quedas','giam sau','fallers']],
 ['watch',['pantauan','watchlist','watch','favorit','favoritos','theo doi','daftar saya','daftar kamu','my list']],
 ['global',['global','market cap','seberapa besar','how big','dominasi','dominance','total crypto','pasar crypto','crypto market','cuanto vale cripto','tamanho da cripto','crypto hien lon']],
 ['breadth',['token token','tokens look','bagaimana token','kondisi token','owl score','lampu','tenang','calm','semua token','all tokens','los tokens','os tokens','cac token']],
];
export function matchAskQuery(query,{assets=[],coins=[]}={}){
 const q=normalizeAsk(query); if(!q) return {kind:'unknown'};
 const padded=' '+q+' ';
 const find=(rows,fields)=>{let best=null;
  for(const r of rows) for(const f of fields){const v=normalizeAsk(r?.[f]);
   if(v.length>=2&&padded.includes(' '+v+' ')&&(!best||v.length>best.len)) best={row:r,len:v.length}}
  return best?.row||null};
 const asset=find(assets,['token','name','symbol','id']);
 const coin=find(coins,['name','symbol','id']);
 for(const [kind,words] of ASK_TOPICS)
  if(words.some(w=>padded.includes(' '+w+' ')||q.includes(w)))
   return {kind,assetId:asset?.id||null,coinId:coin?.id||null,query:q};
 if(asset) return {kind:'asset',assetId:asset.id,coinId:coin?.id||null,query:q};
 if(coin) return {kind:'coin',coinId:coin.id,assetId:null,query:q};
 return {kind:'unknown',query:q};
}
