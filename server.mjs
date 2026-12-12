import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createApi} from './api-core.mjs';

// Local convenience only: a gitignored .env beside this file. Real hosts set
// the variable themselves, and an existing environment value always wins.
try{process.loadEnvFile(fileURLToPath(new URL('./.env',import.meta.url)))}catch{}
const root=fileURLToPath(new URL('./public/',import.meta.url));
const PORT=Number(process.env.PORT||4173);
const api=createApi({key:process.env.COINGECKO_API_KEY||'',profile:process.env.TICKEROWL_PROFILE==='1'});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
http.createServer(async(req,res)=>{
  try{
    const u=new URL(req.url,'http://x');
    const apiResponse=await api.handle(u.pathname,u.searchParams);
    if(apiResponse){res.writeHead(apiResponse.statusCode,apiResponse.headers);return res.end(apiResponse.body)}
    if(u.pathname==='/lib.mjs'){const body=await readFile(fileURLToPath(new URL('./lib.mjs',import.meta.url)));res.writeHead(200,{'content-type':'text/javascript','x-content-type-options':'nosniff'});return res.end(body)} // shared logic, no secrets
    const rel=u.pathname==='/'?'index.html':normalize(decodeURIComponent(u.pathname)).replace(/^\/+/, '');
    if(rel.startsWith('..')||rel.includes('/../')) throw new Error('bad path');
    const body=await readFile(join(root,rel));
    res.writeHead(200,{'content-type':types[extname(rel)]||'application/octet-stream','x-content-type-options':'nosniff','referrer-policy':'no-referrer'});res.end(body);
  }catch(e){res.writeHead(e.code==='ENOENT'?404:500,{'content-type':'application/json'});res.end(JSON.stringify({error:String(e.message||e)}))}
}).listen(PORT,'0.0.0.0',()=>console.log(`TickerOwl http://localhost:${PORT} mode=${api.mode}`));
