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
 {id:'slv',symbol:'SLV',token:'SLVx',name:'iShares Silver Trust',type:'etf',mint:'XsxAd6okt8y1RRK6gNg7iJaqiWNiq5Md5EDf3ZrF2dm',hue:210,blurb:{id:'ETF perak AS',en:'US silver ETF',es:'ETF de plata de EE. UU.',pt:'ETF de prata dos EUA',vi:'ETF bạc của Mỹ'}},
 {id:'gld',symbol:'GLD',token:'GLDx',name:'SPDR Gold Shares',type:'etf',mint:'Xsv9hRk1z5ystj9MhnA7Lq4vjSsLwzL2nxrwmwtD3re',hue:45,blurb:{id:'ETF emas AS',en:'US gold ETF',es:'ETF de oro de EE. UU.',pt:'ETF de ouro dos EUA',vi:'ETF vàng của Mỹ'}},
 {id:'spcx',symbol:'SPCX',token:'SPCXx',name:'SpaceX',type:'stock',mint:'Xs3oZwbHvqis4NYcf4YKWmEia2eC84wSiVrcYcTqpH8',hue:215,blurb:{id:'Roket dan Starlink',en:'Rockets and Starlink',es:'Cohetes y Starlink',pt:'Foguetes e Starlink',vi:'Tên lửa và Starlink'}},
 {id:'gme',symbol:'GME',token:'GMEx',name:'GameStop',type:'stock',mint:'Xsf9mBktVB9BSU5kf4nHxPq5hCBJ2j2ui3ecFGxPRGc',hue:0,blurb:{id:'Toko game AS',en:'US game retailer',es:'Tienda de videojuegos de EE. UU.',pt:'Loja de games dos EUA',vi:'Nhà bán lẻ game Mỹ'}},
 {id:'hood',symbol:'HOOD',token:'HOODx',name:'Robinhood',type:'stock',mint:'XsvNBAYkrDRNhA7wPHQfX3ZUXZyZLdnCQDfHZ56bzpg',hue:95,blurb:{id:'Aplikasi investasi AS',en:'US investing app',es:'App de inversión de EE. UU.',pt:'App de investimentos dos EUA',vi:'Ứng dụng đầu tư Mỹ'}},
 {id:'mcd',symbol:'MCD',token:'MCDx',name:"McDonald's",type:'stock',mint:'XsqE9cRRpzxcGKDXj1BJ7Xmg4GRhZoyY1KpmGSxAWT2',hue:45,blurb:{id:'Restoran cepat saji',en:'Fast-food restaurants',es:'Restaurantes de comida rápida',pt:'Restaurantes fast-food',vi:'Nhà hàng thức ăn nhanh'}},
 {id:'avgo',symbol:'AVGO',token:'AVGOx',name:'Broadcom',type:'stock',mint:'XsgSaSvNSqLTtFuyWPBhK9196Xb9Bbdyjj4fH3cPJGo',hue:350,blurb:{id:'Chip dan perangkat lunak',en:'Chips and software',es:'Chips y software',pt:'Chips e software',vi:'Chip và phần mềm'}},
 {id:'pltr',symbol:'PLTR',token:'PLTRx',name:'Palantir',type:'stock',mint:'XsoBhf2ufR8fTyNSjqfU71DYGaE6Z3SUGAidpzriAA4',hue:230,blurb:{id:'Perangkat lunak data dan AI',en:'Data and AI software',es:'Software de datos e IA',pt:'Software de dados e IA',vi:'Phần mềm dữ liệu và AI'}},
];
// Catalog note: US stocks/ETFs only, so the New York session check stays
// truthful. SPCX is not an exception: Space Exploration Technologies,
// Nasdaq SPCX, SEC CIK 1181412 (catalog audit 2026-12-12; the private
// PreStocks/Tessera SpaceX units were excluded there). The session
// calendar below is the scheduled NYSE one, applied as the New York
// regular-hours clock; no per-exchange calendar is claimed. MSFT/META/CRCL/COIN/GLD pools were verified live on public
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
// Event instants travel as UTC ISO strings; the New York rendering uses
// America/New_York (DST-safe), never the viewer's zone. The label is the
// city's plain name, not a bare "ET" a first-time user cannot read; the
// caller may pass the localized name and add the viewer's local time.
export function formatNewYorkEvent(at,locale='en-US',name='New York'){
 return new Date(at).toLocaleString(locale,{timeZone:'America/New_York',weekday:'short',hour:'2-digit',minute:'2-digit'})+' '+name;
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
// Milliseconds until the session boundary a market reading was taken
// before (negative once it has passed, Infinity with no event). Every
// cache layer caps itself with this: a snapshot scored "closed" at
// 09:29 New York must never be served at 09:34 next to a live clock
// (screenshot V-2: 2-min server cache + 2-min client
// interval stacked across the 09:30 open).
export function marketBoundaryMs(market,nowMs=Date.now()){
 const at=Date.parse(market?.nextEvent?.at||'');
 return Number.isFinite(at)?at-nowMs:Infinity;
}
export function summarizePools(pools,referencePrice=null,market=marketStatus()){
 const clean=pools.filter(p=>p.price>0&&p.reserve>=1000).sort((a,b)=>b.reserve-a.reserve).slice(0,8);
 // This is a monitor, not a place to buy: a curated asset whose main pool
 // is under $10k (SLVx, about $3k on 2026-12-12) stays visible with a
 // very-thin flag and whatever honest light the rules give it. Pools under
 // $1k are still dropped, so an empty/$0 asset has no summary at all.
 if(!clean.length) return null;
 const totalReserve=clean.reduce((s,p)=>s+p.reserve,0);
 const main=clean[0];
 // Agreement/best/worst ignore dust pools: a $1k pool inside the top 8
 // printed INTC spread 242% and PTN 232% (catalog verify 2026-12-13)
 // beside a $101k main pool, and could name an untradeable price the
 // "lowest pool". A pool counts at $10k+ or 25% of the main pool (so
 // genuinely thin assets like SLVx keep their real neighbours). No
 // fallback to the shown list: one solid pool beside $1k dust used to
 // re-admit the dust wholesale (probe 2026-12-15: $1m main + $1.2k/$1.1k
 // pools printed 319% spread and named the dust cheapest/dearest), and
 // dust in the weighted denominator moved both spread and the no-reference
 // fallback. One solid pool is one comparable pool, however many dust
 // rows are shown underneath it.
 const agree=clean.filter(p=>p.reserve>=10000||p.reserve>=main.reserve*.25);
 const weighted=agree.reduce((s,p)=>s+p.price*p.reserve,0)
  /agree.reduce((s,p)=>s+p.reserve,0);
 const prices=agree.map(p=>p.price);
 const spreadPct=(Math.max(...prices)-Math.min(...prices))/weighted*100;
 const hasRef=referencePrice>0, ref=hasRef?referencePrice:weighted;
 const deviationPct=(main.price-ref)/ref*100;
 const volume24h=clean.reduce((s,p)=>s+(p.volume24h||0),0);
 // TickerOwl's own transparent rules — not CoinGecko fields and not investment advice.
 let points=0; const reasons=[];
 // No outside reference, no price points: the weighted fallback contains
 // the main pool itself, so PUSA scored 2/2 for sitting -0.25% from its
 // own pools (catalog verify 2026-12-13). The deviation still shows,
 // labelled pool-weighted; it just cannot pass a check, and its reason
 // must not read green "close" beside two failed price checks.
 if(!hasRef)reasons.push('price_no_ref');
 else if(Math.abs(deviationPct)<=.35){points+=2;reasons.push('price_close')}else if(Math.abs(deviationPct)<=1){points+=1;reasons.push('price_watch')}else reasons.push('price_far');
 if(main.reserve>=500000){points+=2;reasons.push('liquidity_deep')}else if(main.reserve>=100000){points+=1;reasons.push('liquidity_ok')}else reasons.push('liquidity_thin');
 // One pool cannot agree with itself: its 0% spread earned both
 // agreement points (data audit 2026-12-15). No second pool, no
 // agreement points; the reason reuses the one-pool UI string.
 const comparable=agree.length>=2;
 if(!comparable)reasons.push('pools_single');
 else if(spreadPct<=.75){points+=2;reasons.push('pools_agree')}else if(spreadPct<=2){points+=1;reasons.push('pools_mixed')}else reasons.push('pools_disagree');
 if(market.open){points+=1;reasons.push('market_open')}else reasons.push('market_closed');
 const verdict=points>=6?'calm':points>=4?'careful':'wait';
 // The seven points, one row each, so the UI can show exactly what passed.
 const checks=[
  {id:'price_near',pass:hasRef&&Math.abs(deviationPct)<=1},
  {id:'price_tight',pass:hasRef&&Math.abs(deviationPct)<=.35},
  {id:'liquidity_present',pass:main.reserve>=100000},
  {id:'liquidity_deep_check',pass:main.reserve>=500000},
  {id:'pools_close',pass:comparable&&spreadPct<=2},
  {id:'pools_tight',pass:comparable&&spreadPct<=.75},
  {id:'market_open_check',pass:!!market.open}];
 const best=[...agree].sort((a,b)=>a.price-b.price)[0];
 const worst=[...agree].sort((a,b)=>b.price-a.price)[0];
 return {main,pools:clean,poolsIndexed:pools.length,poolsEligible:pools.filter(p=>p.price>0&&p.reserve>=1000).length,checks,
  bestPool:best,worstPool:worst,bestVsMainUsd:main.price-best.price,poolRangeUsd:worst.price-best.price,
  afterHours:market.open||!hasRef?null:{premiumPct:deviationPct,premiumUsd:main.price-ref},weightedPrice:weighted,referencePrice:ref,referenceKind:referencePrice>0?'coingecko_rwa_aggregate':'solana_liquidity_weighted',deviationPct,spreadPct,totalReserve,volume24h,points,maxPoints:7,verdict,reasons,veryThin:main.reserve<10000};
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
// Decimals for a printed percent that can never contradict the check
// beside it. Two decimals normally; more only when rounding would cross
// a real Owl Score / impact threshold (0.354% failed the 0.35% check
// while printing +0.35%, 0.496% impact read "small" beside 0.50%).
export function percentDisplayDigits(value,thresholds=[.35,.5,.75,1,2]){
 // Snap binary float noise first (qa-20261215i item 45: an exact +2%
 // drift computed as 2.0000000000000018, so no digits under ten could
 // agree with the 2% threshold and the note printed +2,0000000000%).
 // 1e-9 of a percent is far below any real price ratio; 0.3500001
 // still keeps the extra digits its check needs.
 const a=Math.round(Math.abs(Number(value))*1e9)/1e9; if(!Number.isFinite(a))return 2;
 for(let d=2;d<10;d++){const r=Math.round(a*10**d)/10**d;
  if(thresholds.every(k=>(a<=k)===(r<=k)&&(a<k)===(r<k)))return d}
 return 10;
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
 // Sort and de-duplicate by timestamp (last row wins, as candles do):
 // first/last/from/to and the drawn line must never depend on upstream
 // row order, and one instant cannot carry two prices.
 const byTs=new Map();
 for(const p of Array.isArray(prices)?prices:[])
  if(Array.isArray(p)&&Number.isFinite(p[0])&&p[0]>=0&&p[0]<=8.64e15&&num(p[1])>0) byTs.set(p[0],p);
 const clean=[...byTs.values()].sort((a,b)=>a[0]-b[0]);
 if(clean.length<minPoints) return null; // dense real history only; never an empty-looking chart
 // tokenized_total_volumes is the rolling 24h volume at each timestamp,
 // documented in the same market_chart response. Matched by timestamp,
 // never invented: a point without a volume row simply carries null.
 const vol=new Map((Array.isArray(volumes)?volumes:[]).filter(p=>Array.isArray(p)&&num(p[1])!=null&&num(p[1])>=0).map(p=>[p[0],num(p[1])])); // num() null passes >=0: a malformed volume became an invented 0
 const values=clean.map(p=>num(p[1])), low=Math.min(...values), high=Math.max(...values);
 const first=values[0], last=values.at(-1), step=Math.max(1,Math.floor(clean.length/240));
 const extreme=new Set([values.indexOf(low),values.indexOf(high)]); // the drawn line must reach the printed low/high
 return {points:clean.filter((_,i)=>i%step===0||i===clean.length-1||extreme.has(i)).map(p=>[p[0],Number(num(p[1]).toPrecision(10)),vol.has(p[0])?Math.round(vol.get(p[0])):null]),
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
// Browser-storage id lists (watch/pins/recent): format-checked, deduped and
// capped, so corrupt or bloated localStorage cannot drive one catalog
// fetch per invented id on load. 150 covers the 103-token catalog.
export function storedIds(value,cap=150){
 return Array.isArray(value)?[...new Set(value.filter(x=>typeof x==='string'&&/^[a-z0-9]{2,10}$/.test(x)))].slice(0,cap):[];}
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
  if(/^[a-z]{2,8}$/.test(id)&&r&&VERDICTS.has(r.verdict)&&Number.isInteger(r.points)&&r.points>=0&&r.points<=7&&typeof r.price==='number'&&Number.isFinite(r.price)&&r.price>0)
   assets[id]={verdict:r.verdict,points:r.points,price:r.price};
 return Object.keys(assets).length?{version:1,at:value.at,assets}:null;
}
export function compareDailySnapshot(snapshot,assets,ids,at=Date.now()){
 const base=validDailySnapshot(snapshot);
 if(!base)return {state:'first',baseline:null,elapsedMs:null,rows:[]};
 const elapsedMs=Number(at)-base.at;
 // A baseline stamped far in the future (clock change, corrupt storage)
 // would stay tooSoon forever and never be overwritten; reseed instead.
 if(elapsedMs<-5*60*1000)return {state:'first',baseline:null,elapsedMs:null,rows:[]};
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
 if(digits===0&&(a===0||a>=10)) return v.toLocaleString(locale,{minimumFractionDigits:0,maximumFractionDigits:0});
 if(a>0&&a<1) return new Intl.NumberFormat(locale,{minimumSignificantDigits:4,maximumSignificantDigits:4}).format(v);
 const d=a>=100000?0:2;
 return v.toLocaleString(locale,{minimumFractionDigits:d,maximumFractionDigits:d});
}
// Compact money, one tidy rule in every locale and currency. Intl compact
// stops at its largest unit (id-ID trillions), so a rupiah market cap is a
// four- or five-digit mantissa: the old western-mantissa decimal rule printed
// "Rp 4051,18 T" beside "Rp 32.912,2 T" — no grouping under five digits
// (CLDR auto) and spurious decimals. Grouping is therefore always on, and
// decimals follow the mantissa Intl actually chose (ja/hi units differ from
// powers of a thousand): under ten keeps two ($1.79T, $3.04B), two digits
// one ($37.5B), three or more none (Rp 32.912 T, Rp 4.051 T, $977B). The unit
// itself stays CLDR's; no larger unit is invented. currency=null formats the
// bare number for non-fiat units, whose code the caller appends.
export function formatCompactAmount(value,locale='en-US',currency=null){
 const v=Number(value);if(!Number.isFinite(v))return '';
 // minimumFractionDigits must be explicit: Node 22 otherwise derives it
 // from the currency and prints $50.0 where Node 24 prints $50.
 const make=d=>new Intl.NumberFormat(locale,{...(currency?{style:'currency',currency,currencyDisplay:'symbol'}:{}),
  notation:'compact',useGrouping:true,minimumFractionDigits:0,maximumFractionDigits:d});
 const probe=make(2);
 const digits=probe.formatToParts(v).filter(p=>p.type==='integer')
  .reduce((n,p)=>n+p.value.length,0);
 return (digits<=1?probe:make(digits===2?1:0)).format(v);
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
  if(!(ts>0&&o>0&&h>0&&l>0&&c>0&&(v==null||v>=0)&&h>=l&&h>=Math.max(o,c)*0.999999&&l<=Math.min(o,c)*1.000001))continue; // a missing volume is null, never a TypeError or a fake 0
  seen.set(ts,[ts*1000,...[o,h,l,c].map(x=>Number(x.toPrecision(10))),v==null?null:Number(v.toPrecision(8))]);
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
// - PPI: BLS December 2026 and 2027 selected-release schedules, 08:30 ET.
// - NYSE holidays/early closes: the 2026-2028 table above.
// Re-verified date by date 2026-12-13 against the Fed's revised tentative
// 2027 schedule (2026-11-12), both BLS release schedules, and the NYSE
// Group 2026/2027/2028 holiday and early-closings calendar (2025-12-23):
// every date already matched, including no 2028 New Year's Day closure
// (1 Jan 2028 is a Saturday). The 14:00 ET FOMC time is the usual statement
// time; the 2027 schedule release itself prints no time.
// No forecast/actual/previous numbers and no prediction: dates only.
// `impact` is TickerOwl's own classification for scanning the calendar
// (FOMC/CPI/jobs high, PPI and NYSE holidays/early closes medium), never an
// official Fed/BLS/NYSE rating, and the UI labels it that way.
export const AGENDA_SOURCES={
 fomc:'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',
 cpi:'https://www.bls.gov/schedule/news_release/cpi.htm',
 nfp:'https://www.bls.gov/schedule/news_release/empsit.htm',
 ppi:'https://www.bls.gov/news.release/ppi.htm',
 nyse:'https://www.nyse.com/trade/hours-calendars'};
const FOMC_DECISIONS=['2027-01-27','2027-03-17','2027-04-28','2027-06-09','2027-07-28','2027-09-15','2027-11-17','2028-01-26'];
const CPI_RELEASES=['2027-01-13','2027-02-11','2027-03-10','2027-04-13','2027-05-12','2027-06-10','2027-07-14','2027-08-11','2027-09-14','2027-10-14','2027-11-10','2027-12-10'];
const NFP_RELEASES=['2027-01-08','2027-02-05','2027-03-05','2027-04-02','2027-05-07','2027-06-04','2027-07-02','2027-08-06','2027-09-03','2027-10-08','2027-11-05','2027-12-03'];
const PPI_RELEASES=['2026-12-15','2027-01-14','2027-02-12','2027-03-12','2027-04-14','2027-05-13','2027-06-11','2027-07-15','2027-08-10','2027-09-10','2027-10-15','2027-11-12','2027-12-15'];
export function upcomingAgenda(now=new Date(),limit=6){
 const at=(date,h,mi)=>{const [y,mo,d]=date.split('-').map(Number);return nyToUtc(y,mo,d,h,mi)};
 const events=[
  ...FOMC_DECISIONS.map(date=>({kind:'fomc',impact:'high',date,at:at(date,14,0),et:'14:00',tentative:true,source:AGENDA_SOURCES.fomc})),
  ...CPI_RELEASES.map(date=>({kind:'cpi',impact:'high',date,at:at(date,8,30),et:'08:30',source:AGENDA_SOURCES.cpi})),
  ...PPI_RELEASES.map(date=>({kind:'ppi',impact:'medium',date,at:at(date,8,30),et:'08:30',source:AGENDA_SOURCES.ppi})),
  ...NFP_RELEASES.map(date=>({kind:'nfp',impact:'high',date,at:at(date,8,30),et:'08:30',source:AGENDA_SOURCES.nfp})),
  ...[...NYSE_HOLIDAYS].map(date=>({kind:'holiday',impact:'medium',date,at:at(date,0,0),et:null,source:AGENDA_SOURCES.nyse})),
  ...[...NYSE_EARLY_CLOSES].map(date=>({kind:'early',impact:'medium',date,at:at(date,13,0),et:'13:00',source:AGENDA_SOURCES.nyse}))];
 // A holiday is all day in New York: it stays listed on the day itself
 // (at midnight it used to vanish, so Dec 25 showed no closure at all).
 const p=nyParts(now),today=`${p.year}-${String(p.month).padStart(2,'0')}-${String(p.day).padStart(2,'0')}`;
 return events.filter(e=>e.at>now||(e.kind==='holiday'&&e.date===today)).sort((a,b)=>a.at-b.at).slice(0,limit)
  .map(e=>({...e,at:e.at.toISOString(),today:e.kind==='holiday'&&e.date===today,
   inMinutes:Math.max(0,Math.round((e.at-now)/60000))}));
}
// Calendar ranges are read off the New York date each event already
// carries, so a viewer's timezone can never move an event into another
// week or month: 'week' is the current Monday-Sunday week in New York,
// 'month' the current New York calendar month, 'all' everything in code.
export function filterAgenda(events,range,now=new Date()){
 if(range!=='week'&&range!=='month') return events;
 const p=nyParts(now),iso=d=>d.toISOString().slice(0,10);
 const today=new Date(Date.UTC(p.year,p.month-1,p.day));
 let start,end;
 if(range==='week'){start=new Date(today);start.setUTCDate(today.getUTCDate()-(today.getUTCDay()+6)%7);
  end=new Date(start);end.setUTCDate(start.getUTCDate()+6)}
 else{start=new Date(Date.UTC(p.year,p.month-1,1));end=new Date(Date.UTC(p.year,p.month,0))}
 return events.filter(e=>e.date>=iso(start)&&e.date<=iso(end));
}

// Ranges that actually hold a date, and a selection that can never land
// on an empty view: late December the default month held nothing upcoming
// while January sat behind an "All" tap, and empty week/month buttons
// were still offered despite the calendar's own rule.
export function agendaView(events,range,now=new Date()){
 const ranges=['week','month','all'].map(k=>[k,filterAgenda(events,k,now).length])
  .filter(([k,n])=>k==='all'||n>0);
 const selected=ranges.some(([k])=>k===range)?range:'all';
 return {ranges,selected,events:filterAgenda(events,selected,now)};
}
// Last listed New York date per series, read off the tables above so the
// UI coverage note can never drift from the code: BLS ends in 2027 while
// NYSE closures run through 2028, and an unlabelled "All" made 2028 look
// as if no CPI/jobs/PPI releases were scheduled at all.
export function agendaCoverage(){
 const last=a=>[...a].sort().at(-1);
 return {fomc:last(FOMC_DECISIONS),cpi:last(CPI_RELEASES),nfp:last(NFP_RELEASES),
  ppi:last(PPI_RELEASES),nyse:last([...NYSE_HOLIDAYS,...NYSE_EARLY_CLOSES])};
}

// Does a CoinGecko headline plainly name this token? A bare
// case-insensitive token|symbol|name regex matched "meme coin" for COINx,
// "trading strategy" for MSTRx, "inner circle" for CRCLx and "spy
// agencies" for SPYx. Rules: $TICKER always; the xStocks token name; a
// bare symbol only in exact uppercase and never an ordinary word; the
// company name except names that are ordinary words, which need a
// distinctive alias instead. A missed headline is honest; a wrong one
// under a token's name is not.
const GENERIC_SYMBOLS=new Set(['ANT','ARM','BA','BB','BE','BOT','BULL','COIN','COST','DRAM','FLY','HOOD','KO','META','MU','NET','RACE','RIOT','RUM','SHOP','SNAP','SPY','UPS']);
const HEADLINE_ALIASES={mstr:['MicroStrategy'],crcl:['Circle Internet'],
 snap:['Snap Inc','Snapchat'],qubt:['Quantum Computing Inc'],meta:['Meta Platforms']};
const AMBIGUOUS_NAMES=new Set(['Strategy','Circle','Snap','Quantum Computing','Meta']);
export function matchingHeadline(asset,title){
 const text=String(title??''); if(!asset||!text) return false;
 const esc=v=>String(v).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const word=(v,flags='i')=>new RegExp(`(?<![\\p{L}\\p{N}])${esc(v)}(?![\\p{L}\\p{N}])`,flags+'u').test(text);
 // A cashtag for an ordinary word must be the uppercase ticker itself:
 // "$coin meme pumps" is not Coinbase, "$COIN" is (parent-check 2026-12-15).
 if(new RegExp(`\\$${esc(asset.token)}(?![\\p{L}\\p{N}])`,'iu').test(text)) return true;
 if(new RegExp(`\\$${esc(asset.symbol)}(?![\\p{L}\\p{N}])`,
   GENERIC_SYMBOLS.has(asset.symbol)?'u':'iu').test(text)) return true;
 if(asset.token&&asset.token!==asset.symbol&&word(asset.token)) return true;
 if(asset.symbol?.length>=3&&!GENERIC_SYMBOLS.has(asset.symbol)&&word(asset.symbol,'')) return true;
 if((HEADLINE_ALIASES[asset.id]||[]).some(v=>word(v))) return true;
 // "Meta raises capex" is the company; a meta analysis is not. The bare
 // name only counts capitalised and not as the research prefix.
 if(asset.id==='meta') return word('Meta','')&&!/meta[-\s](analysis|analisis|review)\b/i.test(text);
 return !!asset.name&&!AMBIGUOUS_NAMES.has(asset.name)&&word(asset.name);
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

// Owl AI is a data lookup, not an LLM: a typed question is matched against
// the assets/coins actually loaded and a fixed topic list (English and
// Indonesian keywords, plus the obvious Spanish/Portuguese/Vietnamese
// words). No match means the UI says so; nothing is ever generated.
export function normalizeAsk(v){
 return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .toLocaleLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
const ASK_TOPICS=[
 ['prediction',['prediksi','forecast','predict','akan naik','akan turun','bakal naik','bakal turun','will it','should i buy','should i sell','should i hold','worth buying','bagus dibeli','layak dibeli','rekomendasi','sinyal beli','sinyal jual','buy signal','sell signal','hold or sell','buy or sell','beli atau jual','buat cuan','pasti cuan','beli sekarang','jual sekarang','target harga','price target','prediccion','previsao','du doan','deberia comprar','deberia vender','vale a pena comprar','co nen mua','faut il acheter']],
 ['news',['berita','news','headline','kabar','noticias','noticia','manchete','tin tuc','tin']],
 ['fear',['fear','greed','takut','serakah','miedo','codicia','medo','ganancia','tham lam','so hai','sentimen','sentiment']],
 ['agenda',['agenda','fomc','cpi','nfp','jadwal','kalender','calendar','calendario','lich','inflasi','inflation','suku bunga','rate decision','jobs report','pekerjaan']],
 ['gold',['emas','gold','xau','oro','ouro','vang']],
 ['fx',['kurs','forex','exchange rate','mata uang','currency','rupiah','dolar','dollar','euro','yen','idr','moneda','moeda','ty gia']],
 ['thin',['tipis','thin','thinnest','likuiditas','liquidity','fino','fina','mong','pool kecil','smallest pool','paling sepi','pool sepi','quietest pool','sepi']],
 ['drift',['drift','melenceng','setelah tutup','after hours','after close','bursa tutup','market closed','desvio','lech']],
 ['gap',['selisih','gap','brecha','diferenca','chenh lech','spread pool','pool gap']],
 ['trending',['trending','tren','tendencia','thinh hanh','paling dicari','most searched']],
 ['gainers',['gainer','naik tertinggi','paling naik','top naik','subidas','altas','tang manh','risers']],
 ['losers',['loser','turun terdalam','paling turun','caidas','quedas','giam sau','fallers']],
 ['watch',['pantauan','watchlist','watch','favorit','favoritos','theo doi','daftar saya','daftar kamu','my list']],
 ['global',['global','market cap','seberapa besar','how big','dominasi','dominance','total crypto','pasar crypto','crypto market','cuanto vale cripto','tamanho da cripto','crypto hien lon']],
 ['breadth',['token token','tokens look','bagaimana token','kondisi token','owl score','lampu','tenang','calm','semua token','all tokens','los tokens','os tokens','cac token']],
];
// New-user help, still a fixed lookup and not an LLM. A first-time visitor
// asks "gimana cara pakek platform ini", not a ticker, and used to get
// "no match". These intents cover the 12 UI languages (en id es pt vi zh ja
// ko hi fr tr th), casual Indonesian/English and common typos, and are
// matched compositionally (how/where/meaning markers x topic words) rather
// than as one memorised sentence per question. Guards keep data intents
// intact: a named asset with no explicit help verb ("tesla", "gimana
// tesla"), a bare data topic ("fear", "selisih pool", "pantauan saya") and
// prediction asks never become help. Answers live in app.js, built mostly
// from the already-translated guide/glossary/method strings.
export function normalizeAskUnicode(v){
 return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .toLocaleLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
}
const H_HOW=['gimana','gmn','gmna','bagaimana','cara','caranya','kek mana','kayak mana','kayak gimana','how','como','lam sao','cach','the nao','怎么','如何','どうやって','どうすれば','使い方','어떻게','कैसे','comment','nasıl','ยังไง','อย่างไร','วิธี'];
const H_WHERE=['di mana','dimana','dmn','where','donde','onde','o dau','在哪','哪里','どこ','어디','कहाँ','कहां','ou est','ou sont','nerede','ที่ไหน'];
const H_MEAN=['apa','apaan','arti','artinya','maksud','maksudnya','jelaskan','jelasin','penjelasan','what','meaning','mean','explain','que es','que significa','explica','o que','significa','explique','la gi','nghia','giai thich','是什么','什么意思','解释','とは','意味','何','説明','무엇','뭐','뜻','설명','이란','क्या','मतलब','समझा','qu est','c est quoi','signifie','explique','nedir','ne demek','anlamı','คืออะไร','อะไร','หมายถึง','อธิบาย'];
const H_CHANGE=['ganti','ubah','change','switch','cambiar','mudar','trocar','đoi','换','更改','変更','変え','바꾸','बदल','changer','degistir','değiştir','เปลี่ยน'];
const H_ADD=['tambah','tambahin','nambah','add','simpan','save','bintang','star','agregar','anadir','adicionar','them','添加','追加','추가','जोड़','ajouter','ekle','เพิ่ม'];
const H_SEE=['cek','ngecek','check','lihat','liat','melihat','look','see','cari','nyari','search','find','buka','open','revisar','reviso','revisa','ver','buscar','verificar','procurar','xem','kiem tra','tim','查看','查','搜索','找','検索','見','確認','확인','검색','찾','देख','खोज','जाँच','voir','chercher','verifier','bak','ara','kontrol','ดู','ค้นหา','เช็ก','ตรวจสอบ'];
// Free-form concept markers (Gate20 Owl free): a concept question rarely
// says "apa itu". "Kenapa ETF bisa isinya banyak perusahaan?", "kalau pool
// sepi kenapa harga lompat?", "does a stock token really own the share?"
// are concept questions too. How alone is deliberately NOT a marker, so a
// status ask ("cac token the nao") stays data; how-phrases that ask how a
// thing works are listed explicitly.
const H_CONCEPT=['kenapa','knp','kok','kalau','kalo','beda','bedanya','perbedaan','beneran','benarkah','betul','bisa','ngaruh','pengaruh','dampak','isinya','berisi','punya','kepemilikan','libur','tetap','jalan','gerak','lompat','sepi','bahayanya','gunanya','baca','dibaca','bekerja','berfungsi','dihitung','diukur','ditentukan','diterbitkan','diperdagangkan','ditukar','tanggung jawab','jaminan','cara kerja','kerjanya','gimana sih','penting','dari mana','asalnya','berasal','underlying','why','if','difference','different','really','does','do','can','could','hold','holds','own','owns','ownership','holiday','still','work','works','affect','affects','matter','matters','jump','jumps','quiet','read','backed','responsible','calculated','measured','issued','traded','contains','contain','inside','happen','happens','how does','how do','how can','por que','porque','diferencia','puede','diferenca','pode','tai sao','neu','khac','为什么','如果','区别','可以','怎么运作','なぜ','もし','違い','できる','仕組み','왜','만약','차이','क्यों','अगर','अंतर','pourquoi','peut','neden','eger','olabilir','ทำไม','ถ้า','ได้ไหม'];
const H_DEFS=[
 ['def-score',['owl score','skor','skornya','score','lampu','lampunya','traffic light','light','semaforo','puntuacion','pontuacao','đen','diem','信号灯','评分','ライト','スコア','신호등','점수','लाइट','स्कोर','feu','ışık','puan','ไฟ','คะแนน','tenang bergejolak','calm choppy','7 cek','seven checks','tujuh cek']],
 ['def-pool',['pool','kolam','tempat tukar','swap pool','池子','资金池','プール','풀','पूल','พูล']],
 ['def-gap',['gap','selisih','brecha','diferenca','chenh lech','差距','差价','差','차이','अंतर','ecart','fark','ส่วนต่าง']],
 ['def-liq',['likuiditas','liquidity','likuid','liquidez','thanh khoan','流动性','流動性','유동성','तरलता','liquidite','likidite','สภาพคล่อง']],
 ['def-candle',['candle','candlestick','lilin','vela','velas','nen','蜡烛','k线','ローソク','캔들','कैंडल','bougie','mum','แท่งเทียน']],
 ['def-rsi',['rsi','macd','indikator','indicator','indicadores','indicador','chi bao','指标','指標','지표','संकेतक','indicateur','gosterge','gösterge','ตัวชี้วัด']],
 ['def-fear',['fear','greed','takut','serakah','miedo','codicia','medo','ganancia','so hai','tham lam','恐惧','贪婪','恐怖','強欲','공포','탐욕','डर','लालच','peur','cupidite','korku','acgozluluk','ความกลัว','ความโลภ']],
 ['def-rpc',['rpc','remote procedure call']],
 ['def-mint',['mint','alamat token','token address','contract address','alamat kontrak','direccion del token','endereco do token','dia chi token','代币地址','トークンアドレス','토큰 주소','टोकन पता','adresse du token','token adresi','ที่อยู่โทเคน']],
 ['def-sec',['sec','securities and exchange','filing','filings','dokumen resmi','laporan perusahaan','informes','relatorios','bao cao','文件','申告','공시','फाइलिंग','depots','bildirimler','เอกสารยื่น']],
 ['def-jupiter',['jupiter','jup ag']],
 ['def-ref',['acuan','harga acuan','pembanding','harga pembanding','comparison price','reference','reference price','referencia','tham chieu','参考价','基準価格','기준 가격','संदर्भ','prix de reference','referans','ราคาอ้างอิง']],
 ['def-slip',['slippage','quote','kuotasi','kutipan harga','cotizacion','cotacao','bao gia','滑点','スリッページ','슬리피지','स्लिपेज','glissement','kayma','สลิปเพจ']],
 ['def-issuer',['issuer','penerbit','emisor','emissor','nha phat hanh','发行方','発行者','발행자','जारीकर्ता','emetteur','ihracci','ผู้ออก']],
 ['def-dividend',['dividen','dividend','dividends','dividendo','dividendos','co tuc','股息','配当','배당','लाभांश','dividende','temettu','temettü','เงินปันผล']],
 ['def-etf',['etf','exchange traded fund','dana bursa']],
 ['def-rwa',['rwa','token saham','saham token','stock token','stock tokens','tokenized','tokenisasi','acciones tokenizadas','acoes tokenizadas','co phieu ma hoa','股票代币','株式トークン','주식 토큰','स्टॉक टोकन','actions tokenisees','hisse token','โทเคนหุ้น','real world asset']],
 ['def-exchange',['bursa','bursa saham','pasar saham','stock exchange','exchange','bolsa','bolsa de valores','san chung khoan','证券交易所','交易所','株式市場','거래소','स्टॉक एक्सचेंज','bourse','borsa','ตลาดหลักทรัพย์','nyse','nasdaq','broker','sekuritas']],
 ['def-stock',['saham','emiten','stock','stocks','share','shares','accion','acciones','acao','acoes','co phieu','股票','株式','주식','स्टॉक','शेयर','action','actions','hisse','หุ้น']],
 ['def-token',['token','代币','トークン','토큰','टोकन','โทเคน']],
 ['def-solana',['solana','blockchain','区块链','ブロックチェーン','블록체인','ब्लॉकचेन','บล็อกเชน']],
];
export function matchAskHelp(query,{named=false}={}){
 const u=normalizeAskUnicode(query); if(!u) return null;
 const padded=' '+u+' ', words=u.split(' ').filter(Boolean);
 // Latin phrases match on word boundaries (so "ver" is not inside
 // "verificar"); scripts without spaces match as substrings.
 const has=(...list)=>list.flat().some(raw=>{const w=normalizeAskUnicode(raw);
  return !!w&&(/^[a-z0-9đı ]+$/.test(w)
   ?new RegExp('(?<![a-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![a-z0-9])').test(u)
   :u.includes(w))});
 // A coin named in its own script is still a named asset, not small talk.
 if(has(['比特币','ビットコイン','비트코인','बिटकॉइन','บิตคอยน์','ソラナ','솔라나','सोलाना','โซลานา','以太坊','イーサリアム','이더리움','एथेरियम','อีเธอเรียม'])) named=true;
 const how=has(H_HOW), where=has(H_WHERE), mean=has(H_MEAN), see=has(H_SEE);
 // Plainly off-topic never becomes the "how to start" card just because
 // it contains a how/this word ("cuaca hari ini gimana").
 if(has(['cuaca','weather','presiden','president','sepak bola','football','soccer','puisi','poem','resep','recipe','天气','天気','날씨','मौसम','meteo','hava durumu','อากาศ'])) return null;
 if(has(['kamu ai','ini ai','ai bukan','bukan ai','are you ai','is this ai','an ai','chatbot','llm','robot','eres ia','es ia','voce e ia','ban la ai','你是ai','ai吗','aiですか','aiなの','ai인가','ai हो','ai है','tu es une ia','c est une ia','yapay zeka','เป็น ai','ai หรือ'])||u==='ai'||u==='ia') return 'notai';
 if(has(['tidak muncul','ga muncul','gak muncul','nggak muncul','ngga muncul','kosong','blank','error','gagal muat','gagal dimuat','tidak bisa dimuat','loading terus','data hilang','data tidak ada','datanya mana','basi','stale','not loading','wont load','won t load','no data','empty','missing data','data missing','no aparece','vacio','nao aparece','vazio','khong hien','trong','不显示','没有数据','空的','表示されない','データがない','안 보여','데이터가 없','नहीं दिख','डेटा नहीं','ne s affiche','aucune donnee','vide','gorunmuyor','görünmüyor','veri yok','ไม่แสดง','ไม่มีข้อมูล','ว่างเปล่า'])) return 'missing';
 // "Cara beli saham" is a real concept question, not "can I buy here?":
 // it gets the regulated-broker vs Solana-token answer (app.js ASK_BUY).
 // Here/login/free asks keep the trade card below, and prediction asks
 // ("should I buy Tesla?", "beli sekarang") never reach this function.
 const buyWord=has(['beli','membeli','buy','buying','purchase','comprar','acheter','mua','买','買','사','खरीद','satin al','ซื้อ']);
 const buyObject=has(['saham','stock','stocks','share','shares','etf','token saham','token','acciones','acoes','co phieu','股票','株式','주식','स्टॉक','शेयर','actions','hisse','หุ้น','broker']);
 if(buyWord&&(buyObject||named)&&!has(['di sini','disini','here','aqui','ici','o day','这里','ここ','여기','यहाँ','burada','ที่นี่'])
   &&(how||where||words.length<=4||has(['lewat','mana','bisa','can','mau','pengen','ingin','want','langkah','steps','step','mulai','start','como','comment']))) return 'buystock';
 if(has(['bisa beli','bisa jual','bisa swap','bisa trading','beli di sini','beli disini','jual di sini','cara beli','cara jual','cara swap','cara trading','beli gimana','login','daftar','bikin akun','buat akun','perlu akun','harus login','akun','bayar','berbayar','gratis','biaya','langganan','premium','can i buy','can i sell','can i trade','can i swap','buy here','sell here','how to buy','how to sell','how to trade','sign up','log in','register','account','is it free','free to use','do i pay','subscription','puedo comprar','comprar aqui','como comprar','iniciar sesion','registrarme','cuenta','gratis','pagar','posso comprar','como comprar','fazer login','cadastrar','conta','mua duoc','mua o day','cach mua','dang nhap','dang ky','tai khoan','mien phi','tra phi','可以买','能买','怎么买','登录','注册','账户','免费','付费','買え','買い方','ログイン','登録','アカウント','無料','有料','살 수','구매할 수','사는 법','로그인','가입','계정','무료','유료','खरीद सक','कैसे खरीद','लॉगिन','खाता','मुफ्त','भुगतान','acheter ici','puis je acheter','comment acheter','se connecter','compte','gratuit','payer','inscription','satın alabilir','nasıl alınır','giris','hesap','ucretsiz','ücretsiz','odeme','ซื้อได้','วิธีซื้อ','เข้าสู่ระบบ','สมัคร','บัญชี','ฟรี','จ่ายเงิน'])) return 'trade';
 // Secret names, bare or asked about, get the wallet safety card (public
 // address only, never enter a seed phrase/private key) in Indonesian too:
 // a separate definition topic had no answer case and fell through to unknown.
 const wallet=has(['wallet','dompet','billetera','carteira','vi','钱包','ウォレット','지갑','वॉलेट','portefeuille','cüzdan','cuzdan','กระเป๋า','seed phrase','private key','kunci pribadi','kunci pribadinya','frasa pemulihan','frasa pemulihannya','read only','read-only','alamat publik','public address']);
 if(wallet) return 'wallet';
 if(has(['simulatornya','simulator','simulasi','simulador','mo phong','模拟','シミュレータ','시뮬레이터','सिम्युलेटर','simulateur','simülatör','ตัวจำลอง','จำลอง','hitung ukuran','size simulator','kalau beli sebesar','if i buy','berapa dapat','how much would i get'])) return 'simulator';
 const watchWords=has(['watchlist','pantauan','pantau','favorit','favorites','favourites','favoritos','theo doi','关注列表','お気に入り','ウォッチリスト','관심 목록','वॉचलिस्ट','favoris','izleme listesi','รายการโปรด']);
 if(has(['pin','alert','notifikasi','notification','notifications','pengingat','reminder','notificaciones','notificacoes','thong bao','提醒','通知','ピン','알림','핀','अलर्ट','bildirim','แจ้งเตือน','ปักหมุด'])||(watchWords&&(how||where||has(H_ADD)||mean))) return 'watchpin';
 const setting=has(['bahasa','language','idioma','ngon ngu','语言','言語','언어','भाषा','langue','dil','ภาษา','mata uang','currency','moneda','moeda','tien te','货币','通貨','통화','मुद्रा','devise','para birimi','สกุลเงิน','tema','theme','giao dien','主题','テーマ','테마','थीम','thème','ธีม','dark mode','light mode','mode gelap','mode terang','tema gelap','tema terang','modo oscuro','modo escuro','che do toi','深色','暗色','ダークモード','다크 모드','डार्क','mode sombre','karanlik','karanlık','โหมดมืด']);
 if((setting&&words.length<=3&&has(['bahasa','language','idioma','tema','theme','ngon ngu','语言','言語','언어','भाषा','langue','ภาษา','dark mode','light mode']))||(setting&&(how||where||has(H_CHANGE)||has(['dark mode','light mode','mode gelap','mode terang','tema gelap','tema terang','modo oscuro','modo escuro','深色','ダークモード','다크 모드','mode sombre','โหมดมืด'])))) return 'settings';
 const newsWords=has(['berita','news','noticias','noticia','manchete','tin tuc','新闻','ニュース','뉴스','समाचार','खबर','actualites','nouvelles','haber','ข่าว','agenda','jadwal','kalender','calendar','calendario','lich','日程','日历','予定','カレンダー','일정','एजेंडा','कैलेंडर','calendrier','ajanda','takvim','กำหนดการ','ปฏิทิน','fomc','cpi','nfp']);
 if(newsWords&&(where||(how&&see))) return 'newsagenda';
 if(has(['fomc','cpi','nfp','agenda','jadwal'])&&has(['ngaruh','pengaruh','dampak','kenapa','why','affect','affects','arti','maksud','penting','matters'])) return 'newsagenda';
 if(has(['sumber','data dari','datanya dari','source','sources','where does the data','data come from','data comes from','fuentes','fuente','fonte','fontes','nguon','数据来源','来源','出典','データ元','출처','स्रोत','kaynak','แหล่งข้อมูล','realtime','real time','seberapa sering','tiap berapa','berapa menit','kapan update','how often','how fresh','cada cuanto','com que frequencia','bao lau','多久更新','更新频率','更新頻度','업데이트 주기','कितनी बार','a quelle frequence','ne sıklıkla','ne siklikla','บ่อยแค่ไหน'])||(!named&&has(['update','diperbarui','pembaruan','actualiza','atualiza','cap nhat','更新','업데이트','अपडेट','mise a jour','guncelle','güncelle','อัปเดต'])&&(how||has(['kapan','when','cuando','quando','khi nao','什么时候','いつ','언제','कब','quand','ne zaman','เมื่อไหร่','terakhir','last'])))) return 'source';
 const price=has(['harga','price','precio','preco','gia','价格','価格','가격','कीमत','prix','fiyat','ราคา']);
 const differs=has(['beda','berbeda','kok beda','different','differs','difiere','diferente','khac','不同','違う','다르','달라','अलग','differente','farklı','farkli','ต่างจาก','ไม่ตรง','tidak sama','gak sama','not the same','mismatch']);
 if(differs&&(price||has(['harganya','coingecko','pool','bursa','exchange','tempat tukar']))) return 'pricediff';
 const closed=has(['bursa tutup','bursa libur','libur bursa','hari libur','market holiday','holiday','libur','market closed','tutup','closed','cerrado','fechado','dong cua','收盘','休場','閉ま','폐장','बंद','ferme','kapalı','kapali','ปิดตลาด','ตลาดปิด','after hours','setelah tutup','akhir pekan','weekend','jam bursa','market hours','market open','bursa buka','pasar buka','us market','jam pasar','buka jam','when does the market','horario del mercado','horario do mercado','gio thi truong','交易时间','取引時間','거래 시간','बाज़ार का समय','heures du marche','piyasa saat','เวลาตลาด']);
 if(closed&&(has(['kenapa','kalau','arti','artinya','apa','kapan','when','why','what','if','weekend','akhir pekan','malam','sabtu','jam','hours','horario','gio','que pasa','o que acontece','thi sao','为什么','怎么','どうなる','なぜ','왜','어떻게','क्यों','क्या','pourquoi','que se passe','neden','ne olur','ทำไม','ถ้า','gimana','gmn','bagaimana','how','como','libur','holiday','tetap','still','jalan','penting'])||has(['jam bursa','market hours','jam pasar']))) return 'closed';
 if(has(['risiko','risikonya','resiko','risk','risks','bahaya','rugi','aman','jaminan','pasti untung','pasti cuan','guarantee','guaranteed','safe','disclaimer','riesgo','peligro','seguro','risco','rui ro','an toan','风险','安全吗','リスク','安全','위험','안전','जोखिम','सुरक्षित','risque','güvenli','guvenli','ความเสี่ยง','ปลอดภัย'])) return 'risk';
 if(has(['cari token','cari coin','cari saham','search token','find a token','find a coin','token mana','daftar token','list token','token apa aja','coin apa aja','what tokens','which tokens','semua aset','all assets'])) return 'check';
 if((how||where)&&see) return 'check';
 // A superlative over pools/tokens is a data question ("token apa yang
 // poolnya paling sepi?"), never a definition: let the data topics win.
 if(has(['paling','terkecil','terbesar','tertipis','most','least','thinnest','quietest','biggest','largest','smallest','widest'])
   &&has(['pool','poolnya','likuiditas','liquidity','selisih','selisihnya','gap','token'])) return null;
 const concept=mean||has(H_CONCEPT,H_CONCEPT.map(x=>x+'nya'));
 for(const [topic,terms] of H_DEFS)
  if(has(terms,terms.map(x=>x+'nya'))&&(concept||(['def-rsi','def-candle','def-rwa','def-rpc','def-sec','def-jupiter','def-etf','def-mint','def-slip','def-dividend','def-exchange'].includes(topic)&&words.length<=4))) return topic;
 const use=has(['pakai','pakek','pake','make','gunakan','guna','pakainya','pakeknya','pakenya','makenya','gunain','menggunakan','use','usar','uso','usa','dung','用','使','사용','इस्तेमाल','उपयोग','utiliser','kullan','kullanılır','kullanmak','kullanırım','ใช้','kerja','work','works','funciona','hoat dong','marche','çalış','calis']);
 const platform=has(['platform','aplikasi','app','ini','tickerowl','this','site','website','situs','esto','esta','isto','isso','nay','đây','这','これ','이것','이거','이게','यह','ceci','bu','นี่','owl']);
 if(has(['mulai dari mana','mulai gimana','mulainya','baru di sini','orang baru','pengguna baru','pemula','bingung','tutorial','panduan','ajarin','tolong ajarin','langkah langkah','langkahnya','getting started','get started','where do i start','where to start','i m new','im new','new here','beginner','confused','walk me through','show me how','first time','por donde empiezo','soy nuevo','principiante','guia','por onde comeco','sou novo','iniciante','bắt đầu từ đâu','bắt đầu','moi den','nguoi moi','huong dan','怎么开始','从哪开始','新手','教程','始め方','初心者','어디서 시작','초보','처음이에요','कहाँ से शुरू','कहां से शुरू','नया हूँ','नया हूं','par ou commencer','je debute','nouveau ici','nereden başlarım','nereden başla','yeniyim','rehber','เริ่มจากไหน','มือใหม่','bantuan','help','ayuda','ajuda','giup','帮助','ヘルプ','도움말','मदद','aide','yardım','yardim','ช่วยเหลือ'])) return 'start';
 if(how&&(use||platform||words.length<=2)&&!named) return 'start';
 if(has(['fitur','fiturnya','features','bisa apa','ngapain','funciones','funcoes','tinh nang','功能','機能','기능','सुविधा','fonctionnalites','özellik','ฟีเจอร์','buat apa','untuk apa','fungsinya','fungsi','what does this do','purpose','para que sirve','para que serve','de lam gi','有什么用','何のため','무슨 용도','किस लिए','a quoi ca sert','ne ise yarar','ne işe yarar','ใช้ทำอะไร','qu est ce','bu ne','bu nedir'])||(mean&&platform&&!named)) return 'what';
 return null;
}
export function matchAskQuery(query,{assets=[],coins=[]}={}){
 const q=normalizeAsk(query); if(!q&&!normalizeAskUnicode(query)) return {kind:'unknown'};
 const padded=' '+q+' ';
 const find=(rows,fields)=>{let best=null;
  for(const r of rows) for(const f of fields){const v=normalizeAsk(r?.[f]);
   if(v.length>=2&&padded.includes(' '+v+' ')&&(!best||v.length>best.len)) best={row:r,len:v.length}}
  return best?.row||null};
 const asset=find(assets,['token','name','symbol','id']);
 const coin=find(coins,['name','symbol','id']);
 const topic=([kind,words])=>words.some(w=>padded.includes(' '+w+' ')||(q&&q.includes(w)));
  // A bare date word is a calendar question ("besok bursa buka jam
  // berapa", "agenda besok"), not a prediction. It only counts as one
  // with a named asset or price movement, and never over agenda/hours.
  const dateWord=['besok','tomorrow','minggu depan','next week','manana','amanha','ngay mai'].some(w=>padded.includes(' '+w+' '));
  const calendar=['agenda','jadwal','kalender','calendar','jam bursa','bursa buka','bursa tutup','libur','holiday','market open','market hours','buka jam','horario','lich'].some(w=>q.includes(w));
  const movement=['naik','turun','harga','price','rise','fall','up or down','gimana','how'].some(w=>padded.includes(' '+w+' '));
  if(topic(ASK_TOPICS[0])||(dateWord&&!calendar&&(asset||coin||movement)))
   return {kind:'prediction',assetId:asset?.id||null,coinId:coin?.id||null,query:q};
 const help=matchAskHelp(query,{named:!!(asset||coin)});
 if(help) return {kind:'help',topic:help,assetId:asset?.id||null,coinId:coin?.id||null,query:q||normalizeAskUnicode(query)};
 for(const entry of ASK_TOPICS.slice(1))
  // A named asset beats a whole-market topic: "is Tesla calm right now?"
  // must answer Tesla, not the breadth line (gate 4 new-person test).
  if(topic(entry)&&!(asset&&['breadth','thin','gap','drift','watch','global'].includes(entry[0])))
   return {kind:entry[0],assetId:asset?.id||null,coinId:coin?.id||null,query:q};
 if(asset) return {kind:'asset',assetId:asset.id,coinId:coin?.id||null,query:q};
 if(coin) return {kind:'coin',coinId:coin.id,assetId:null,query:q};
 return {kind:'unknown',query:q};
}
