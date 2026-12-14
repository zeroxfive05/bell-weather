import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createApi} from './api-core.mjs';
import {ASK_MAX_BODY_BYTES} from './ask-core.mjs';

// Local convenience only: a gitignored .env beside this file. Real hosts set
// the variable themselves, and an existing environment value always wins.
try{process.loadEnvFile(fileURLToPath(new URL('./.env',import.meta.url)))}catch{}
const root=fileURLToPath(new URL('./public/',import.meta.url));
const PORT=Number(process.env.PORT||4173);
const api=createApi({key:process.env.COINGECKO_API_KEY||'',profile:process.env.TICKEROWL_PROFILE==='1',
  cloudflareAccountId:process.env.CLOUDFLARE_ACCOUNT_ID||'',cloudflareAiToken:process.env.CLOUDFLARE_AI_TOKEN||'',
  cloudflareAiModel:process.env.CLOUDFLARE_AI_MODEL||''});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
http.createServer(async(req,res)=>{
  try{
    const u=new URL(req.url,'http://x');
    if(u.pathname==='/api/ask'){
      // The one POST route. Body capped while reading, socket ip only
      // (no proxy headers trusted locally), question never logged.
      const send=(status,body,extra={})=>{res.writeHead(status,{'content-type':'application/json','cache-control':'no-store',...extra});res.end(typeof body==='string'?body:JSON.stringify(body))};
      if(req.method!=='POST') return send(405,{error:'method not allowed',fallback:true},{allow:'POST'});
      if(!/^application\/json\b/i.test(req.headers['content-type']||'')) return send(415,{error:'expected application/json',fallback:true});
      const chunks=[]; let size=0;
      for await (const chunk of req){ size+=chunk.length; if(size>ASK_MAX_BODY_BYTES) return send(413,{error:'request too large',fallback:true}); chunks.push(chunk) }
      const r=await api.ask(Buffer.concat(chunks).toString('utf8'),{ip:req.socket.remoteAddress||'unknown'});
      return send(r.statusCode,r.body,r.headers);
    }
    const apiResponse=await api.handle(u.pathname,u.searchParams);
    if(apiResponse){res.writeHead(apiResponse.statusCode,apiResponse.headers);return res.end(apiResponse.body)}
    if(u.pathname==='/lib.mjs'){const body=await readFile(fileURLToPath(new URL('./lib.mjs',import.meta.url)));res.writeHead(200,{'content-type':'text/javascript','x-content-type-options':'nosniff'});return res.end(body)} // shared logic, no secrets
    const rel=u.pathname==='/'?'index.html':normalize(decodeURIComponent(u.pathname)).replace(/^\/+/, '');
    if(rel.startsWith('..')||rel.includes('/../')) throw new Error('bad path');
    const body=await readFile(join(root,rel));
    res.writeHead(200,{'content-type':types[extname(rel)]||'application/octet-stream','x-content-type-options':'nosniff','referrer-policy':'no-referrer'});res.end(body);
  }catch(e){res.writeHead(e.code==='ENOENT'?404:500,{'content-type':'application/json'});res.end(JSON.stringify({error:String(e.message||e)}))}
}).listen(PORT,'0.0.0.0',()=>console.log(`TickerOwl http://localhost:${PORT} mode=${api.mode}`));
