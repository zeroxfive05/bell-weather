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
  assert.equal(data.assets.length,14);
  assert.ok(data.assets.every(a=>a.summary?.main?.price===100&&a.error===null));
  assert.equal(calls.length,14);
  assert.ok(calls.every(c=>c.url.startsWith('https://api.geckoterminal.com/')));
  assert.ok(calls.every(c=>!('x-cg-pro-api-key' in c.headers)));

  // The warm function instance reuses the same two-minute API cache.
  await handler(new Request('https://example.test/api/assets'));
  assert.equal(calls.length,14);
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
  assert.equal(JSON.parse(await assets.clone().text()).assets.length,14);
  assert.ok(seen.length>0&&seen.every(v=>v===dummy));
  assert.ok(!(await health.text()).includes(dummy)&&!(await assets.text()).includes(dummy));
});

test('deployed Netlify entrypoint is a GET-only /api/* function',()=>{
  assert.equal(typeof netlifyFunction,'function');
  assert.deepEqual(config,{path:'/api/*',method:['GET']});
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
    if(u.pathname.endsWith('/coins/markets'))return jsonResponse([{id:'bitcoin',symbol:'btc',name:'Bitcoin',current_price:47600,price_change_percentage_1h_in_currency:.14,price_change_percentage_24h_in_currency:1.95,price_change_percentage_7d_in_currency:6.1,market_cap:958191911653,total_volume:25620077307,sparkline_in_7d:{price:Array.from({length:168},(_,j)=>45000+j*10)},market_cap_rank:1,image:'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png',last_updated:'2026-12-12T09:48:56Z'},
{id:'ethereum',symbol:'eth',name:'Ethereum',current_price:1461.63,price_change_percentage_24h:.9,market_cap_rank:2,image:'https://evil.example/x.png',last_updated:'2026-12-12T09:48:56Z'},
{id:'tether',symbol:'usdt',name:'Tether',current_price:1,price_change_percentage_24h:.01,market_cap_rank:3,last_updated:'2026-12-12T09:48:56Z'},
{id:'usd-coin',symbol:'usdc',name:'USDC',current_price:1,price_change_percentage_24h:.01,market_cap_rank:4,last_updated:'2026-12-12T09:48:56Z'},
...['BNB','XRP','SOL','TRX','HYPE','ZEC','LEO','DOGE','XMR','LINK'].map((s,i)=>({id:s.toLowerCase(),symbol:s.toLowerCase(),name:s+' Coin',current_price:s==='DOGE'?.04760294:100-i,price_change_percentage_1h_in_currency:.2,price_change_percentage_24h_in_currency:i-2,price_change_percentage_7d_in_currency:3-i,market_cap:5e10-i*1e9,total_volume:1e8,sparkline_in_7d:{price:Array.from({length:168},(_,j)=>100+j/50)},market_cap_rank:5+i,image:'https://coin-images.coingecko.com/coins/images/'+(10+i)+'/large/x.png',last_updated:'2026-12-12T09:48:56Z'})),
...Array.from({length:35},(_,i)=>({id:'coin-'+(i+16),symbol:'c'+(i+16),name:'Coin '+(i+16),current_price:10+i,price_change_percentage_1h_in_currency:.1,price_change_percentage_24h_in_currency:1,price_change_percentage_7d_in_currency:-2,market_cap:1e9-i*1e6,total_volume:1e7,sparkline_in_7d:{price:Array.from({length:168},(_,j)=>10+j/100)},market_cap_rank:16+i,image:'https://coin-images.coingecko.com/coins/images/'+(100+i)+'/large/x.png',last_updated:'2026-12-12T09:48:56Z'})),{id:'figure-heloc',symbol:'figr',name:'Figure Heloc',current_price:1.048,price_change_percentage_24h:null,market_cap_rank:8}]);
    if(u.pathname.endsWith('/rwas/markets'))return jsonResponse([]);
    return jsonResponse(poolPayload(u.pathname.split('/').at(-2)));};
  const data=JSON.parse((await createApi({key:'dummy',fetchImpl,publicPaceMs:0}).handle('/api/assets')).body);
  assert.equal(data.assets.length,14);
  assert.equal(data.fx.rates.IDR,16650);assert.equal(data.fx.rates.EUR,.92);
  assert.equal(data.fx.rates.SOL,.005);assert.equal(data.fx.rates.USDC,1);
  assert.equal(data.context.items.length,10);
  assert.deepEqual(data.context.items.slice(0,4).map(c=>c.symbol),['BTC','ETH','BNB','XRP']);
  assert.ok(!data.context.items.some(c=>['USDT','USDC','FIGR'].includes(c.symbol)));
  assert.equal(data.context.items[1].image,null); // non-CoinGecko logo host dropped
  assert.equal(data.context.updatedAt,'2026-12-12T09:48:56.000Z');
  assert.equal(data.context.gold.price,4000); // 100000 USD per BTC / 25 XAU per BTC
  assert.equal(data.context.gold.indicative,true);
  assert.equal(data.context.crypto.length,50);
  assert.ok(data.context.crypto.some(c=>c.symbol==='USDT')); // table keeps API order
  assert.equal(data.context.crypto.find(c=>c.id==='figure-heloc').change24h,null);
  assert.equal(data.context.crypto[0].url,'https://www.coingecko.com/en/coins/bitcoin');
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
      item('Duplicate','https://example.com/sol')]);};
  const api=createApi({key:'dummy',fetchImpl});
  const d=JSON.parse((await api.handle('/api/news',new URLSearchParams({lang:'id'}))).body);
  assert.equal(d.items.length,3);
  assert.deepEqual(d.items.map(i=>i.relevant),[true,true,false]);
  assert.equal(d.items[0].title,'Tokenized stock venue opens');
  assert.equal(d.items[0].image,null,'non-CoinGecko image dropped');
  assert.ok(!d.items[2].title.includes('<'));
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
    if(u.pathname.endsWith('/search/trending'))return jsonResponse({coins:[{item:{id:'evaa-protocol',name:'EVAA Protocol',symbol:'EVAA',market_cap_rank:866,small:'https://coin-images.coingecko.com/x.png',data:{price:.793,price_change_percentage_24h:{usd:12.4}}}},{item:{id:'bad id!',name:'Bad',symbol:'B',data:{price:1}}}]});
    if(u.pathname.endsWith('/rwas/markets'))return jsonResponse([]);
    if(u.pathname.endsWith('/coins/markets'))return jsonResponse([]);
    return jsonResponse(poolPayload(u.pathname.split('/').at(-2)));};
  const api=createApi({key:'dummy',fetchImpl,publicPaceMs:0});
  const d=JSON.parse((await api.handle('/api/assets')).body);
  assert.equal(d.overview.btcDominance,54.3577);
  assert.deepEqual(d.overview.marketCapChart,[]); // 429 chart omitted, stats kept
  assert.equal(d.overview.updatedAt,'2026-12-12T09:52:39.000Z');
  assert.equal(globalCalls,1);
  assert.equal(d.overview.fearGreed.value,15);
  assert.equal(d.overview.fearGreed.history.length,2); // out-of-range dropped
  assert.equal(d.overview.trending.length,1); // bad id dropped
  assert.equal(d.overview.trending[0].url,'https://www.coingecko.com/en/coins/evaa-protocol');
  // API units are plain USD: 57,888,980,354 is billions (id-ID "57,9 M").
  assert.equal(d.overview.volume24h,57888980354.04);
  assert.match(new Intl.NumberFormat('id-ID',{notation:'compact'}).format(d.overview.volume24h),/M$/);
});

test('Jupiter quote and SEC filings are read-only complements',async()=>{
  const fetchImpl=async url=>{const u=new URL(url);
    if(u.hostname==='lite-api.jup.ag')return jsonResponse({outAmount:'28438169',priceImpactPct:'0.000116',routePlan:[{}]});
    if(u.pathname.endsWith('company_tickers.json'))return jsonResponse({0:{cik_str:1318605,ticker:'TSLA',title:'Tesla'}});
    if(u.hostname==='data.sec.gov')return jsonResponse({name:'Tesla, Inc.',filings:{recent:{form:['10-Q','4'],filingDate:['2026-10-22','2026-10-01'],accessionNumber:['0001-26-1','x'],primaryDocument:['a.htm','c.htm']}}});
    return jsonResponse({});};
  const api=createApi({key:'dummy',fetchImpl,publicPaceMs:0});
  const q=JSON.parse((await api.handle('/api/quote',new URLSearchParams({asset:'tsla',amount:'100'}))).body);
  assert.equal(q.tokens,0.28438169);
  const c=JSON.parse((await api.handle('/api/company',new URLSearchParams({asset:'tsla'}))).body);
  assert.equal(c.filings.length,1);assert.equal(c.filings[0].form,'10-Q');
});
