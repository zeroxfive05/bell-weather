import test from 'node:test';
import assert from 'node:assert/strict';
import {createApi,createWebHandler} from '../api-core.mjs';
import netlifyFunction,{config} from '../netlify/functions/api.mjs';

function jsonResponse(data){
  return {ok:true,status:200,headers:{get:()=>null},json:async()=>data};
}
function poolPayload(mint){
  return {
    data:[{
      attributes:{
        address:'mock-pool',name:'MOCK / USDC',base_token_price_usd:'100',
        reserve_in_usd:'1000000',volume_usd:{h24:'12345'},
        price_change_percentage:{h24:'1.5'},transactions:{h24:{buys:3,sells:2}},
        pool_created_at:'2026-01-01T00:00:00Z'
      },
      relationships:{
        base_token:{data:{id:`solana_${mint}`}},
        dex:{data:{id:'mock-dex'}}
      }
    }],
    included:[{id:'mock-dex',attributes:{name:'Mock DEX'}}]
  };
}

test('Netlify function serves health and mocked public assets without a key',async()=>{
  const calls=[];
  const fetchImpl=async(url,options)=>{
    calls.push({url:String(url),headers:options.headers});
    const mint=new URL(url).pathname.split('/').at(-2);
    return jsonResponse(poolPayload(mint));
  };
  const handler=createWebHandler(createApi({fetchImpl,publicPaceMs:0}));

  const health=await handler(new Request('https://example.test/api/health'));
  assert.equal(health.status,200);
  assert.deepEqual(JSON.parse(await health.clone().text()),{ok:true,mode:'public'});

  const assets=await handler(new Request('https://example.test/api/assets'));
  assert.equal(assets.status,200);
  const data=JSON.parse(await assets.clone().text());
  assert.equal(data.mode,'public_geckoterminal');
  assert.equal(data.assets.length,20);
  assert.ok(data.assets.every(a=>a.summary?.main?.price===100&&a.error===null));
  assert.equal(calls.length,20);
  assert.ok(calls.every(c=>c.url.startsWith('https://api.geckoterminal.com/')));
  assert.ok(calls.every(c=>!('x-cg-pro-api-key' in c.headers)));

  // The warm function instance reuses the same two-minute API cache.
  await handler(new Request('https://example.test/api/assets'));
  assert.equal(calls.length,20);
});

test('Netlify function rejects other methods and unknown API routes',async()=>{
  const handler=createWebHandler(createApi({fetchImpl:async()=>{throw new Error('must not fetch')}}));
  assert.equal((await handler(new Request('https://example.test/api/assets',{method:'POST'}))).status,405);
  assert.equal((await handler(new Request('https://example.test/api/nope'))).status,404);
});

test('a server-side key goes only in upstream headers, never the response',async()=>{
  const dummy='dummy-value-for-this-unit-test';
  const seen=[];
  const fetchImpl=async(url,options)=>{
    seen.push(options.headers['x-cg-pro-api-key']);
    const u=new URL(url);
    if(u.pathname.endsWith('/rwas/markets')) return jsonResponse([]);
    return jsonResponse(poolPayload(u.pathname.split('/').at(-2)));
  };
  const handler=createWebHandler(createApi({key:dummy,fetchImpl,publicPaceMs:0}));
  const health=await handler(new Request('https://example.test/api/health'));
  const assets=await handler(new Request('https://example.test/api/assets'));
  assert.deepEqual(JSON.parse(await health.clone().text()),{ok:true,mode:'analyst'});
  assert.equal(JSON.parse(await assets.clone().text()).assets.length,20);
  assert.ok(seen.length>0&&seen.every(v=>v===dummy));
  assert.ok(!(await health.text()).includes(dummy)&&!(await assets.text()).includes(dummy));
});

test('deployed Netlify entrypoint is a /api/* function, POST only for /api/ask',()=>{
  assert.equal(typeof netlifyFunction,'function');
  assert.deepEqual(config,{path:'/api/*',method:['GET','POST']});
});

test('chart ranges map to CoinGecko days, cache, and reject unknown ranges',async()=>{
  const calls=[];
  const fetchImpl=async url=>{const u=new URL(url);calls.push(u);
    if(u.pathname.endsWith('/rwas/markets'))return jsonResponse(u.searchParams.get('asset_type')==='stock'
      ?[{id:'tesla-xstock',symbol:'TSLA',tokenized_market_data:{current_price:100}}]:[]);
    if(u.pathname.includes('market_chart'))return jsonResponse({tokenized_prices:Array.from({length:24},(_,i)=>[i+1,100+i])});
    return jsonResponse({});};
  const api=createApi({key:'dummy',fetchImpl});
  for(const [r,d] of [['24h','1'],['7d','7'],['90d','90'],['1y','365'],['all','max']]){
    const res=await api.handle('/api/chart',new URLSearchParams({asset:'tsla',range:r}));
    assert.equal(res.statusCode,200,r);assert.equal(JSON.parse(res.body).requestedDays,d);
  }
  const n=calls.filter(u=>u.pathname.includes('market_chart')).length;
  await api.handle('/api/chart',new URLSearchParams({asset:'tsla',range:'7d'}));
  assert.equal(calls.filter(u=>u.pathname.includes('market_chart')).length,n,'cached');
  assert.equal((await api.handle('/api/chart',new URLSearchParams({asset:'tsla',range:'5y'}))).statusCode,400);
  assert.equal((await createApi({fetchImpl}).handle('/api/chart',new URLSearchParams({asset:'tsla',range:'7d'}))).statusCode,503);
});

test('fx rates derive from CoinGecko exchange_rates and simple/price',async()=>{
  const fetchImpl=async url=>{const u=new URL(url);
    if(u.pathname.endsWith('/exchange_rates'))return jsonResponse({rates:{usd:{value:100000},idr:{value:1665000000},eur:{value:92000},gbp:{value:77000},jpy:{value:16100000},aud:{value:153000},chf:{value:86000},cad:{value:144000},nzd:{value:186000},xau:{name:'Gold - Troy Ounce',unit:'XAU',value:25,type:'commodity'}}});
    if(u.pathname.endsWith('/simple/price'))return jsonResponse({solana:{usd:200},'usd-coin':{usd:1}});
    if(u.pathname.endsWith('/coins/markets'))return jsonResponse([{id:'bitcoin',symbol:'btc',name:'Bitcoin',current_price:47600,price_change_percentage_1h_in_currency:.14,price_change_percentage_24h_in_currency:1.95,price_change_percentage_7d_in_currency:6.1,market_cap:958191911653,circulating_supply:20120000,total_volume:25620077307,sparkline_in_7d:{price:Array.from({length:168},(_,j)=>45000+j*10)},market_cap_rank:1,image:'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png',last_updated:'2026-12-12T09:48:56Z'},
{id:'ethereum',symbol:'eth',name:'Ethereum',current_price:1461.63,price_change_percentage_24h:.9,market_cap_rank:2,image:'https://evil.example/x.png',last_updated:'2026-12-12T09:48:56Z'},
{id:'tether',symbol:'usdt',name:'Tether',current_price:1,price_change_percentage_24h:.01,market_cap_rank:3,last_updated:'2026-12-12T09:48:56Z'},
{id:'usd-coin',symbol:'usdc',name:'USDC',current_price:1,price_change_percentage_24h:.01,market_cap_rank:4,last_updated:'2026-12-12T09:48:56Z'},
...['BNB','XRP','SOL','TRX','HYPE','ZEC','LEO','DOGE','XMR','LINK'].map((s,i)=>({id:s.toLowerCase(),symbol:s.toLowerCase(),name:s+' Coin',current_price:s==='DOGE'?.04760294:100-i,price_change_percentage_1h_in_currency:.2,price_change_percentage_24h_in_currency:i-2,price_change_percentage_7d_in_currency:3-i,market_cap:5e10-i*1e9,total_volume:1e8,sparkline_in_7d:{price:Array.from({length:168},(_,j)=>100+j/50)},market_cap_rank:5+i,image:'https://coin-images.coingecko.com/coins/images/'+(10+i)+'/large/x.png',last_updated:'2026-12-12T09:48:56Z'})),
...Array.from({length:85},(_,i)=>({id:'coin-'+(i+16),symbol:'c'+(i+16),name:'Coin '+(i+16),current_price:10+i,price_change_percentage_1h_in_currency:.1,price_change_percentage_24h_in_currency:1,price_change_percentage_7d_in_currency:-2,market_cap:1e9-i*1e6,total_volume:1e7,sparkline_in_7d:{price:Array.from({length:168},(_,j)=>10+j/100)},market_cap_rank:16+i,image:'https://coin-images.coingecko.com/coins/images/'+(100+i)+'/large/x.png',last_updated:'2026-12-12T09:48:56Z'})),{id:'figure-heloc',symbol:'figr',name:'Figure Heloc',current_price:1.048,price_change_percentage_24h:null,market_cap_rank:8}]);
    if(u.pathname.endsWith('/rwas/markets'))return jsonResponse([]);
    return jsonResponse(poolPayload(u.pathname.split('/').at(-2)));};
  const data=JSON.parse((await createApi({key:'dummy',fetchImpl,publicPaceMs:0,legacyRoutes:true}).handle('/api/assets')).body); // context/overview are legacy-gated
  assert.equal(data.assets.length,20);
  assert.equal(data.fx.rates.IDR,16650);assert.equal(data.fx.rates.EUR,.92);
  assert.equal(data.fx.rates.SOL,.005);assert.equal(data.fx.rates.USDC,1);
  assert.equal(data.context.items.length,10);
  assert.deepEqual(data.context.items.slice(0,4).map(c=>c.symbol),['BTC','ETH','BNB','XRP']);
  assert.ok(!data.context.items.some(c=>['USDT','USDC','FIGR'].includes(c.symbol)));
  assert.equal(data.context.items[1].image,null); // non-CoinGecko logo host dropped
  assert.equal(data.context.updatedAt,'2026-12-12T09:48:56.000Z');
  assert.equal(data.context.gold.price,4000); // 100000 USD per BTC / 25 XAU per BTC
  assert.equal(data.context.gold.indicative,true);
  assert.equal(data.context.crypto.length,100);
  assert.ok(data.context.crypto.some(c=>c.symbol==='USDT')); // table keeps API order
  assert.equal(data.context.crypto.find(c=>c.id==='figure-heloc').change24h,null);
  assert.equal(data.context.crypto[0].url,'https://www.coingecko.com/en/coins/bitcoin');
  assert.equal(data.context.crypto[0].circulatingSupply,20120000);assert.equal(data.context.crypto.find(c=>c.symbol==='USDT').stable,true);
  assert.ok(data.context.crypto[0].sparkline7d.length>=40&&data.context.crypto[0].marketCap>9e11);
  assert.deepEqual(data.context.fxContext.pairs.map(x=>x.pair),
    ['XAU/USD','EUR/USD','GBP/USD','USD/JPY','AUD/USD','USD/CHF','USD/CAD','NZD/USD','USD/IDR']);
  assert.ok(Math.abs(data.context.fxContext.pairs[1].value-1/.92)<1e-9);
  assert.equal(data.context.fxContext.pairs[3].value,161);
  assert.equal(data.context.fxContext.pairs[8].value,16650);
});

test('30m/1h/6h are timestamp slices of the 5-minutely day, with real volume',async()=>{
  const t0=1800000000000, step=5*60000;
  const prices=Array.from({length:289},(_,i)=>[t0+i*step,100+i*.01]);
  const volumes=prices.map(([ts],i)=>[ts,1000000+i*1000]);
  const mk=rows=>async url=>{const u=new URL(url);
    if(u.pathname.endsWith('/rwas/markets'))return jsonResponse(u.searchParams.get('asset_type')==='stock'
      ?[{id:'tesla-xstock',symbol:'TSLA',tokenized_market_data:{current_price:100}}]:[]);
    if(u.pathname.includes('market_chart'))return jsonResponse(rows);
    return jsonResponse({});};
  const api=createApi({key:'dummy',fetchImpl:mk({tokenized_prices:prices,tokenized_total_volumes:volumes})});
  for(const [r,n] of [['30m',7],['1h',13],['6h',73],['24h',289]]){
    const res=await api.handle('/api/chart',new URLSearchParams({asset:'tsla',range:r}));
    assert.equal(res.statusCode,200,r);
    const c=JSON.parse(res.body).chart;
    assert.equal(c.pointCount,n,r);assert.equal(c.hasVolume,true,r);
    assert.ok(c.points.at(-1)[2]>0,'volume rides the point');
    assert.equal(c.points.at(-1)[0],prices.at(-1)[0]);
  }
  // Hourly-only response: a 30m slice has too few real points -> no chart.
  const hourly=Array.from({length:25},(_,i)=>[t0+i*3600000,100+i]);
  const sparse=createApi({key:'dummy',fetchImpl:mk({tokenized_prices:hourly})});
  assert.equal((await sparse.handle('/api/chart',new URLSearchParams({asset:'tsla',range:'30m'}))).statusCode,404);
  assert.equal((await sparse.handle('/api/chart',new URLSearchParams({asset:'tsla',range:'24h'}))).statusCode,200);
});

test('candles map to official OHLCV intervals, sort, cache, refuse sparse',async()=>{
  const calls=[], t0=1800000000;
  const rows=Array.from({length:40},(_,i)=>[t0-i*900,100+i,102+i,99+i,101+i,5000+i]);
  const mk=list=>async url=>{const u=new URL(url);calls.push(u);
    return jsonResponse({data:{attributes:{ohlcv_list:list}},meta:{base:{symbol:'TSLAx'},quote:{symbol:'USDC'}}});};
  const api=createApi({key:'dummy',fetchImpl:mk(rows)});
  for(const [i,tf,agg] of [['1m','minute','1'],['5m','minute','5'],['15m','minute','15'],['1h','hour','1'],['4h','hour','4'],['12h','hour','12'],['1d','day','1']]){
    const res=await api.handle('/api/candles',new URLSearchParams({asset:'tsla',interval:i}));
    assert.equal(res.statusCode,200,i);
    const d=JSON.parse(res.body),u=calls.at(-1);
    assert.ok(u.pathname.endsWith('/ohlcv/'+tf),i);assert.equal(u.searchParams.get('aggregate'),agg);
    assert.ok(+u.searchParams.get('limit')<=1000);assert.equal(u.searchParams.get('currency'),'usd');
    assert.equal(d.chart.pointCount,40);assert.ok(d.chart.candles[0][0]<d.chart.candles.at(-1)[0],'ascending');
    assert.equal(d.base,'TSLAx');assert.equal(d.quote,'USDC');
    assert.match(d.source,/most_liquid_pool/);
  }
  const n=calls.length;
  await api.handle('/api/candles',new URLSearchParams({asset:'tsla',interval:'15m'}));
  assert.equal(calls.length,n,'cached');
  assert.equal((await api.handle('/api/candles',new URLSearchParams({asset:'tsla',interval:'2h'}))).statusCode,400);
  const sparse=createApi({key:'dummy',fetchImpl:mk(rows.slice(0,4))});
  assert.equal((await sparse.handle('/api/candles',new URLSearchParams({asset:'tsla',interval:'1m'}))).statusCode,404);
  assert.equal((await createApi({fetchImpl:mk(rows)}).handle('/api/candles',new URLSearchParams({asset:'tsla',interval:'1m'}))).statusCode,503);
});

test('fx keeps every exchange_rates row with metadata, one call',async()=>{
  let xrCalls=0;
  const rows={usd:{name:'US Dollar',unit:'$',value:100000,type:'fiat'},
   idr:{name:'Indonesian Rupiah',unit:'Rp',value:1665000000,type:'fiat'},
   krw:{name:'South Korean Won',unit:'₩',value:138000000,type:'fiat'},
   btc:{name:'Bitcoin',unit:'BTC',value:1,type:'crypto'},
   sats:{name:'Satoshi',unit:'sats',value:100000000,type:'crypto'},
   eth:{name:'Ether',unit:'ETH',value:30,type:'crypto'},
   xau:{name:'Gold',unit:'XAU',value:25,type:'commodity'},
   xag:{name:'Silver',unit:'XAG',value:2000,type:'commodity'},
   bad:{name:'Bad',unit:'B',value:0,type:'fiat'},
   'x y':{name:'Nope',unit:'N',value:5,type:'fiat'}};
  const fetchImpl=async url=>{const u=new URL(url);
    if(u.pathname.endsWith('/exchange_rates')){xrCalls++;return jsonResponse({rates:rows})}
    if(u.pathname.endsWith('/simple/price'))return jsonResponse({solana:{usd:200},'usd-coin':{usd:1}});
    if(u.pathname.endsWith('/rwas/markets'))return jsonResponse([]);
    return jsonResponse(poolPayload(u.pathname.split('/').at(-2)));};
  const api=createApi({key:'dummy',fetchImpl,publicPaceMs:0});
  const d=JSON.parse((await api.handle('/api/assets')).body);
  assert.equal(d.fx.rates.BTC,0.00001);assert.equal(d.fx.rates.SATS,1000);
  assert.equal(d.fx.rates.XAU,0.00025);assert.equal(d.fx.rates.KRW,1380);
  assert.equal(d.fx.meta.XAU.type,'commodity');assert.equal(d.fx.meta.BTC.name,'Bitcoin');
  assert.equal(d.fx.meta.USDC.name,'USD Coin');
  assert.ok(!('BAD' in d.fx.rates));assert.equal(Object.keys(d.fx.rates).length,10);
  await api.handle('/api/assets');assert.equal(xrCalls,1,'cached, no per-currency calls');
});
test('news: original headlines, Solana/RWA first, sanitized, cached',async()=>{
  let calls=0;
  const item=(title,url,coins=[],img='https://assets.coingecko.com/x.png',at='2026-12-12T08:00:00Z')=>
   ({title,url,image:img,posted_at:at,type:'news',source_name:'Mock Wire',related_coin_ids:coins});
  const fetchImpl=async url=>{calls++;const u=new URL(url);
    if(u.searchParams.get('coin_id')==='solana')return jsonResponse([
      item('Solana pool story','https://example.com/sol',['solana']),
      item('Bad scheme','http://example.com/no',['solana'])]);
    return jsonResponse([
      item('Tokenized stock venue opens','https://example.com/rwa',[],'https://evil.example/x.png','2026-12-12T09:00:00Z'),
      item('<script>Latest crypto headline','https://example.com/gen',[],undefined,'2026-12-12T10:00:00Z'),
      item('Duplicate','https://example.com/sol'),
      item('WIRE: Solana pool story','https://example.com/sol-copy',['solana']),
      item('Cardano ownership map','https://example.com/ada',['solana','cardano'],'https://assets.coingecko.com/ada.png','2026-12-12T11:00:00Z')]);};
  const api=createApi({key:'dummy',fetchImpl});
  const d=JSON.parse((await api.handle('/api/news',new URLSearchParams({lang:'id'}))).body);
  assert.equal(d.items.length,4);
  assert.deepEqual(d.items.map(i=>i.relevant),[true,true,false,false]);
  assert.deepEqual(d.items.find(i=>i.title.startsWith('Cardano')).topics,[],'related id alone is not a Solana tag');
  assert.equal(d.items[0].title,'Tokenized stock venue opens');
  assert.equal(d.items[0].image,null,'non-CoinGecko image dropped');
  assert.ok(d.items.every(i=>!i.title.includes('<')));
  const n=calls;await api.handle('/api/news',new URLSearchParams({lang:'id'}));
  assert.equal(calls,n,'30-minute cache');
  assert.equal((await api.handle('/api/news',new URLSearchParams({lang:'xx'}))).statusCode,400);
  assert.equal((await createApi({fetchImpl}).handle('/api/news',new URLSearchParams({lang:'en'}))).statusCode,503);
});

test('activity is lazy real trades plus holders, thin pool stays honest',async()=>{
  const fetchImpl=async url=>{const u=new URL(url);
    if(u.pathname.endsWith('/trades'))return jsonResponse({data:[
      {attributes:{kind:'sell',volume_in_usd:'79.37',block_timestamp:'2026-12-12T09:23:07Z',is_anomalous:false}},
      {attributes:{kind:'buy',volume_in_usd:'999999',block_timestamp:'2026-12-12T09:30:00Z',is_anomalous:true}}]});
    if(u.pathname.endsWith('/info'))return jsonResponse({data:{attributes:{holders:{count:71442,last_updated:'2026-12-12T09:42:24Z'}}}});
    if(u.pathname.endsWith('/rwas/markets')||u.pathname.endsWith('/exchange_rates')||u.pathname.endsWith('/simple/price'))return jsonResponse(u.pathname.endsWith('/rwas/markets')?[]:{});
    return jsonResponse(poolPayload(u.pathname.split('/').at(-2)));};
  const api=createApi({key:'dummy',fetchImpl,publicPaceMs:0});
  const d=JSON.parse((await api.handle('/api/activity',new URLSearchParams({asset:'tsla'}))).body);
  assert.equal(d.swaps24h,5);assert.equal(d.lastSwap.volumeUsd,79.37);assert.equal(d.holders,71442);
  assert.equal((await api.handle('/api/activity',new URLSearchParams({asset:'btc'}))).statusCode,400);
});

test('global overview is cached context and survives a chart 429',async()=>{
  let globalCalls=0;
  const fetchImpl=async url=>{const u=new URL(url);
    if(u.pathname.endsWith('/global/market_cap_chart'))
      return {ok:false,status:429,headers:{get:()=>null},json:async()=>({})};
    if(u.pathname.endsWith('/global')){globalCalls++;return jsonResponse({data:{
      active_cryptocurrencies:20882,markets:1527,total_market_cap:{usd:1761180856576.58},
      total_volume:{usd:57888980354.04},market_cap_change_percentage_24h_usd:.5155,
      market_cap_percentage:{btc:54.3577,eth:10.1426},fear_and_greed_index:{value:15,sentiment:'extreme_fear'},updated_at:1797069159}});}
    if(u.pathname.endsWith('/global/fear_and_greed_chart'))return jsonResponse({fear_and_greed:[[1794441600000,33,'fear'],[1797068800000,15,'extreme_fear'],[1,140,'bogus']]});
    if(u.pathname.endsWith('/search/trending'))return jsonResponse({coins:[{item:{id:'evaa-protocol',name:'EVAA Protocol',symbol:'EVAA',market_cap_rank:866,small:'https://coin-images.coingecko.com/x.png',data:{price:.793,price_change_percentage_24h:{usd:12.4}}}},...Array.from({length:14},(_,i)=>({item:{id:'t'+i,name:'T'+i,symbol:'T'+i,data:{price:1}}})),{item:{id:'bad id!',name:'Bad',symbol:'B',data:{price:1}}}]});
    if(u.pathname.endsWith('/coins/top_gainers_losers')){const r=(p,n)=>Array.from({length:n},(_,i)=>({id:p+i,name:p+i,symbol:p+i,usd:1,usd_24h_change:i,usd_24h_vol:1000}));return jsonResponse({top_gainers:r('g',35),top_losers:r('l',35)})}
    if(u.pathname.endsWith('/derivatives'))return jsonResponse(Array.from({length:35},(_,i)=>({coin_id:'bitcoin',contract_type:'perpetual',market:'M',symbol:'BTC'+i,price:1,funding_rate:.01,open_interest:1000-i,volume_24h:5})));
    if(u.pathname.endsWith('/coins/list/new'))return jsonResponse(Array.from({length:60},(_,i)=>({id:'n'+i,symbol:'n'+i,name:'N'+i,activated_at:1797000000})));
    if(u.pathname.endsWith('/rwas/markets'))return jsonResponse([]);
    if(u.pathname.endsWith('/coins/markets'))return jsonResponse([]);
    return jsonResponse(poolPayload(u.pathname.split('/').at(-2)));};
  const api=createApi({key:'dummy',fetchImpl,publicPaceMs:0,legacyRoutes:true}); // context/overview are legacy-gated
  const d=JSON.parse((await api.handle('/api/assets')).body);
  assert.equal(d.overview.btcDominance,54.3577);
  assert.deepEqual(d.overview.marketCapChart,[]); // 429 chart omitted, stats kept
  assert.equal(d.overview.updatedAt,'2026-12-12T09:52:39.000Z');
  assert.equal(globalCalls,1);
  assert.equal(d.overview.fearGreed.value,15);
  assert.equal(d.overview.fearGreed.history.length,2); // out-of-range dropped
  assert.equal(d.overview.trending.length,15);assert.equal(d.overview.gainers.length,30);assert.equal(d.overview.losers.length,30);assert.equal(d.overview.derivativesTop.length,30);assert.equal(d.overview.newCoins.length,50);
  assert.equal(d.overview.trending[0].url,'https://www.coingecko.com/en/coins/evaa-protocol');
  // API units are plain USD: 57,888,980,354 is billions (id-ID "57,9 M").
  assert.equal(d.overview.volume24h,57888980354.04);
  assert.match(new Intl.NumberFormat('id-ID',{notation:'compact'}).format(d.overview.volume24h),/M$/);
});

test('Jupiter quote and SEC filings are read-only complements',async()=>{
  const secPaths=[];
  const fetchImpl=async url=>{const u=new URL(url);
    if(u.hostname==='lite-api.jup.ag')return jsonResponse({outAmount:'28438169',priceImpactPct:'0.000116',routePlan:[{}]});
    if(u.hostname==='pro-api.coingecko.com'&&u.pathname.endsWith('/info'))return jsonResponse({data:{attributes:{decimals:8}}});
    // www.sec.gov answered company_tickers.json with 403 from server IPs;
    // the runtime must never depend on that lookup again.
    if(u.hostname==='www.sec.gov')throw new Error('tickers lookup must not be called');
    if(u.hostname==='data.sec.gov'){secPaths.push(u.pathname);
      if(u.pathname.includes('0000884394'))return jsonResponse({name:'SPDR S&P 500 ETF TRUST',filings:{recent:{form:['N-30D','497','N-CSR'],filingDate:['2026-11-27','2026-01-27','2004-12-03'],accessionNumber:['0001-26-2','0001-26-3','0001-04-4'],primaryDocument:['d.htm','e.htm','f.htm']}}});
      return jsonResponse({name:'Tesla, Inc.',filings:{recent:{form:['10-Q','4'],filingDate:['2026-10-22','2026-10-01'],accessionNumber:['0001-26-1','x'],primaryDocument:['a.htm','c.htm']}}});}
    return jsonResponse({});};
  const api=createApi({key:'dummy',fetchImpl,publicPaceMs:0});
  const q=JSON.parse((await api.handle('/api/quote',new URLSearchParams({asset:'tsla',amount:'100'}))).body);
  assert.equal(q.tokens,0.28438169);
  const c=JSON.parse((await api.handle('/api/company',new URLSearchParams({asset:'tsla'}))).body);
  assert.equal(c.filings.length,1);assert.equal(c.filings[0].form,'10-Q');
  assert.equal(c.filings[0].url,'https://www.sec.gov/Archives/edgar/data/1318605/0001261/a.htm');
  // ETF trusts report on N-30D/N-CSR, and ancient rows never pad the list.
  const s=JSON.parse((await api.handle('/api/company',new URLSearchParams({asset:'spy'}))).body);
  assert.deepEqual(s.filings.map(f=>f.form),['N-30D']);
  assert.deepEqual(secPaths,['/submissions/CIK0001318605.json','/submissions/CIK0000884394.json']);
});

test('coin detail is internal, cached, validated, and has no verdict',async()=>{
  let calls=0;const ohlcUrls=[];
  const fetchImpl=async url=>{const u=new URL(url);calls++;
    if(u.pathname.endsWith('/coins/bitcoin'))return jsonResponse({id:'bitcoin',name:'Bitcoin',symbol:'btc',
      market_cap_rank:1,image:{large:'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png'},
      categories:['Layer 1 (L1)','GMCI Index'],description:{en:'<p>Bitcoin &amp; money.</p>',id:'<p>Bitcoin uang.</p>'},localization:{id:'Bitcoin'},sentiment_votes_up_percentage:75.51,sentiment_votes_down_percentage:24.49,
      links:{homepage:['https://bitcoin.org/'],whitepaper:'https://bitcoin.org/bitcoin.pdf'},
      last_updated:'2026-12-12T10:00:00.000Z',market_data:{current_price:{usd:47500},
      price_change_percentage_1h_in_currency:{usd:.2},price_change_percentage_24h_in_currency:{usd:2.1},
      price_change_percentage_7d_in_currency:{usd:5},price_change_percentage_30d_in_currency:{usd:-3},price_change_percentage_1y_in_currency:{usd:-48},fully_diluted_valuation:{usd:997500000000},
      market_cap:{usd:950000000000},total_volume:{usd:24000000000},high_24h:{usd:48000},low_24h:{usd:46000},
      ath:{usd:126000},ath_date:{usd:'2026-01-01T00:00:00.000Z'},ath_change_percentage:{usd:-62},
      atl:{usd:67},atl_date:{usd:'2013-07-06T00:00:00.000Z'},atl_change_percentage:{usd:70000},
      circulating_supply:20100000,total_supply:20100000,max_supply:21000000}});
    if(u.pathname.endsWith('/coins/bitcoin/market_chart'))return jsonResponse({
      prices:Array.from({length:60},(_,i)=>[1700000000000+i*86400000,40000+i*100]),
      total_volumes:Array.from({length:60},(_,i)=>[1700000000000+i*86400000,1000000+i])});
    if(u.pathname.endsWith('/coins/bitcoin/tickers'))return jsonResponse({tickers:[
      {base:'BTC',target:'USDT',market:{name:'Spot A',identifier:'spot_a'},converted_last:{usd:47510},converted_volume:{usd:900000000},trust_score:'green',bid_ask_spread_percentage:.010021,last_traded_at:'2026-12-12T20:40:46.000Z',is_stale:false,is_anomaly:false},
      {base:'BTC',target:'USD',market:{name:'Spot B'},converted_last:{usd:47490},converted_volume:{usd:500000000},trust_score:null,is_stale:false,is_anomaly:false},
      {base:'BTC',target:'USDT',market:{name:'X Futures'},converted_last:{usd:47500},converted_volume:{usd:9e9},is_stale:false,is_anomaly:false},
      {base:'BTC',target:'USDT',market:{name:'Stale'},converted_last:{usd:47500},converted_volume:{usd:8e9},is_stale:true,is_anomaly:false},
      {base:'BTC',target:'USDT',market:{name:'Wild'},converted_last:{usd:90000},converted_volume:{usd:7e9},is_stale:false,is_anomaly:false}]});
    if(u.pathname.endsWith('/exchanges'))return jsonResponse([
      {id:'spot_a',name:'Spot A',image:'https://coin-images.coingecko.com/markets/images/1/small/a.png',trust_score:10,trust_score_rank:4},
      {id:'evil',name:'Evil',image:'https://example.com/x.png',trust_score:1,trust_score_rank:99}]);
    if(u.pathname.endsWith('/coins/categories/list'))return jsonResponse([{category_id:'layer-1',name:'Layer 1 (L1)'}]);
    if(u.pathname.endsWith('/coins/markets'))return jsonResponse([
      {id:'bitcoin',name:'Bitcoin',symbol:'btc',current_price:47500,market_cap_rank:1},
      {id:'ethereum',name:'Ethereum',symbol:'eth',current_price:1461,market_cap_rank:2,price_change_percentage_24h_in_currency:.9,market_cap:1.7e11,image:'https://coin-images.coingecko.com/x.png'}]);
    if(u.pathname.endsWith('/coins/bitcoin/ohlc')){ohlcUrls.push(u);return jsonResponse(
      Array.from({length:40},(_,i)=>[1700000000000+i*86400000,40000+i*100,40500+i*100,39800+i*100,40200+i*100]))}
    return jsonResponse({});};
  const api=createApi({legacyRoutes:true,key:'dummy',fetchImpl,publicPaceMs:0});
  const r=await api.handle('/api/coin',new URLSearchParams({id:'bitcoin',range:'30d'}));
  assert.equal(r.statusCode,200);
  const d=JSON.parse(r.body);
  assert.equal(d.name,'Bitcoin');assert.equal(d.rank,1);assert.equal(d.maxSupply,21000000);
  assert.equal(d.description,'Bitcoin & money.');assert.ok(d.chart.points.length>10);
  assert.equal(d.verdict,undefined);assert.equal(d.checks,undefined);
  assert.equal(d.sentimentUp,75.51);assert.equal(d.sentimentDown,24.49);
  assert.equal(JSON.parse((await api.handle('/api/coin',new URLSearchParams({id:'bitcoin',range:'30d',lang:'id'}))).body).description,'Bitcoin uang.');
  assert.equal(d.change1y,-48);assert.ok(d.fdv>0);
  assert.deepEqual(d.markets.rows.map(x=>x.exchange),['Spot A','Spot B']); // futures/stale/wild removed
  assert.equal(d.markets.returned,5);
  assert.equal(d.markets.kept,2);
  assert.equal(d.markets.rows[0].quote,'USDT');
  assert.equal(d.markets.rows[0].trustScore,10); // /exchanges score, underscore ids kept
  assert.equal(d.markets.rows[0].trustRank,4);
  assert.ok(d.markets.rows[0].image.startsWith('/api/img?u=')); // real logo, same-origin
  assert.equal(d.markets.rows[0].spread,.010021);
  assert.equal(d.markets.rows[0].lastTradedAt,'2026-12-12T20:40:46.000Z');
  assert.ok(Math.abs(d.markets.rows[0].deviation-(47510-47500)/47500*100)<1e-9);
  assert.equal(d.markets.rows[1].image,null); // unknown exchange: plain name, no invented logo
  assert.equal(d.markets.rows[0].depthUp,undefined); // depth is null upstream, never offered
  assert.equal(d.similar.category,'Layer 1 (L1)');
  assert.deepEqual(d.similar.rows.map(x=>x.id),['ethereum']);
  assert.equal(d.candles,null); // OHLC is lazy
  const withCandles=JSON.parse((await api.handle('/api/coin',new URLSearchParams({id:'bitcoin',range:'30d',candles:'1'}))).body);
  assert.equal(withCandles.candles.candles.length,40);
  assert.equal(withCandles.candles.candles[0][5],null); // OHLC has no volume, none invented
  const before=calls;
  await api.handle('/api/coin',new URLSearchParams({id:'bitcoin',range:'30d'}));
  assert.equal(calls,before); // detail + chart both cached
  assert.equal((await api.handle('/api/coin',new URLSearchParams({id:'../etc',range:'30d'}))).statusCode,400);
  // Official coin OHLC timeframes only: auto 30m/4h/4d, paid hourly/daily,
  // 12h aggregated from hourly. No 1m/5m/15m coin candles exist upstream.
  for(const tf of ['30m','1h','12h','1d','4d'])
    await api.handle('/api/coin',new URLSearchParams({id:'bitcoin',range:'30d',candles:'1',tf}));
  assert.deepEqual(ohlcUrls.map(u=>[u.searchParams.get('days'),u.searchParams.get('interval')]),
    [['30',null],['1',null],['7','hourly'],['90','hourly'],['180','daily'],['365',null]]);
  assert.equal(withCandles.candles.tf,'4h');
  assert.equal((await api.handle('/api/coin',new URLSearchParams({id:'bitcoin',range:'30d',candles:'1',tf:'15m'}))).statusCode,400);
  assert.equal((await api.handle('/api/coin',new URLSearchParams({id:'bitcoin',range:'5y'}))).statusCode,400);
});

test('image proxy serves only the two CoinGecko image hosts, cached',async()=>{
  let calls=0;
  const fetchImpl=async(url)=>{calls++;
    if(String(url).includes('/big.png'))return {ok:true,status:200,
      headers:{get:h=>h==='content-type'?'image/png':null},arrayBuffer:async()=>new ArrayBuffer(3000000)};
    if(String(url).includes('/page.html'))return {ok:true,status:200,
      headers:{get:h=>h==='content-type'?'text/html':null},arrayBuffer:async()=>new ArrayBuffer(10)};
    return {ok:true,status:200,headers:{get:h=>h==='content-type'?'image/png':null},
      arrayBuffer:async()=>new Uint8Array([137,80,78,71]).buffer}};
  const api=createApi({key:'dummy',fetchImpl,publicPaceMs:0});
  const good='https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1';
  const r=await api.handle('/api/img',new URLSearchParams({u:good}));
  assert.equal(r.statusCode,200);assert.equal(r.headers['content-type'],'image/png');
  assert.match(r.headers['cache-control'],/max-age=86400/);
  assert.match(r.headers['netlify-cdn-cache-control'],/durable, s-maxage=86400/,'images keep a one-day CDN cache (Terms 6.1)');
  assert.equal(r.headers['x-content-type-options'],'nosniff');
  assert.deepEqual([...r.body],[137,80,78,71]);
  await api.handle('/api/img',new URLSearchParams({u:good}));
  assert.equal(calls,1); // warm-instance cache
  for(const bad of ['https://evil.example/x.png','http://coin-images.coingecko.com/x.png',
      'https://coin-images.coingecko.com.evil.example/x.png','https://user:pass@assets.coingecko.com/x.png',
      'https://assets.coingecko.com:8443/x.png','https://pro-api.coingecko.com/api/v3/coins','not a url',''])
    assert.equal((await api.handle('/api/img',new URLSearchParams({u:bad}))).statusCode,400,bad);
  assert.equal((await api.handle('/api/img',new URLSearchParams({u:'https://assets.coingecko.com/big.png'}))).statusCode,502);
  assert.equal((await api.handle('/api/img',new URLSearchParams({u:'https://assets.coingecko.com/page.html'}))).statusCode,502);
});

test('cold assets stay in one bounded upstream lane, core first',async()=>{
  let running=0,max=0,calls=0; const order=[];
  const fetchImpl=async url=>{const u=new URL(url);calls++;running++;max=Math.max(max,running);
    order.push(u.pathname);
    await new Promise(r=>setTimeout(r,15)); running--;
    if(u.pathname.endsWith('/pools'))return jsonResponse(poolPayload(u.pathname.split('/').at(-2)));
    if(u.pathname.endsWith('/rwas/markets')||u.pathname.endsWith('/coins/markets'))return jsonResponse([]);
    return jsonResponse({});};
  const api=createApi({key:'dummy',fetchImpl,publicPaceMs:0,upstreamConcurrency:3});
  const res=await api.handle('/api/assets');
  const d=JSON.parse(res.body);
  assert.equal(d.assets.length,20);
  assert.ok(d.assets.every(a=>a.summary?.main?.price===100));
  assert.equal(calls,24); // 2 references + 20 pools + 2 fx; legacy context/overview (8 calls) not fetched, no depth ids
  assert.ok(max<=3,`max concurrent upstream ${max}`);
  assert.ok(order[0].endsWith('/rwas/markets')&&order[2].endsWith('/pools'),'verdict core submitted first');
  assert.deepEqual(d.degraded,[]);
  assert.equal(res.headers['netlify-cdn-cache-control'],undefined,'API data is never CDN-cached');
});

test('a hanging optional section degrades by name instead of holding the verdict',async()=>{
  const fetchImpl=async url=>{const u=new URL(url);
    if(u.pathname.endsWith('/global'))return new Promise(()=>{}); // never answers
    if(u.pathname.endsWith('/pools'))return jsonResponse(poolPayload(u.pathname.split('/').at(-2)));
    if(u.pathname.endsWith('/rwas/markets')||u.pathname.endsWith('/coins/markets'))return jsonResponse([]);
    return jsonResponse({});};
  const api=createApi({key:'dummy',fetchImpl,publicPaceMs:0,assetsBudgetMs:250,legacyRoutes:true}); // optional legacy section
  const t0=Date.now(), res=await api.handle('/api/assets'), elapsed=Date.now()-t0;
  const d=JSON.parse(res.body);
  assert.ok(elapsed<3000,`returned in ${elapsed}ms`);
  assert.equal(d.assets.length,20);
  assert.ok(d.assets.every(a=>a.summary?.main?.price===100),'verdict intact');
  assert.equal(d.overview,null);
  assert.deepEqual(d.degraded,['overview']);
  assert.equal(res.headers['cache-control'],'no-store'); // degraded snapshot unstored
  assert.equal(res.headers['netlify-cdn-cache-control'],undefined);
});
