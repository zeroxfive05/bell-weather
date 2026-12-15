import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {isIP} from 'node:net';
import {extname,join,resolve,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {promisify} from 'node:util';
import {brotliCompress,constants as zlibConstants,gzip} from 'node:zlib';
import {createApi} from './api-core.mjs';
import {ASK_MAX_BODY_BYTES} from './ask-core.mjs';
import {createLiveRelay} from './live-relay.mjs';

// Plain Node host adapter (local and Clever Cloud). The API/UI code stays
// host-neutral: this file only supplies what Netlify supplied around it --
// static cache/security headers, compression, MIME types and a client IP
// that is safe to use for the in-memory rate limits. Secrets are read from
// the host environment when the process starts and never sent to a client.

const brotli=promisify(brotliCompress), gzipAsync=promisify(gzip);
const SECURITY_HEADERS={
  'x-content-type-options':'nosniff',
  'referrer-policy':'no-referrer',
  'content-security-policy':"object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
  'x-frame-options':'SAMEORIGIN'
};
const TYPES={
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
  '.json':'application/json','.webmanifest':'application/manifest+json',
  '.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml',
  '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif',
  '.webp':'image/webp','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2'
};
const COMPRESSIBLE=/^(?:text\/|application\/(?:json|manifest\+json|javascript)|image\/svg\+xml)/i;
const NETLIFY_ORIGIN='https://tickerowl.netlify.app';

const cleanIp=value=>{
  let ip=String(value||'').trim().replace(/^\[|\]$/g,'');
  if(ip.toLowerCase().startsWith('::ffff:')) ip=ip.slice(7);
  return isIP(ip)?ip:'';
};

// Clever Cloud documents that its load balancer appends the address it saw
// to the END of X-Forwarded-For, and publishes the load-balancer addresses
// in CC_REVERSE_PROXY_IPS. Trust that last value only when the socket itself
// is one of those proxies. Without Request Flow/Varnish (the deployment
// this adapter is prepared for) that is the client; a direct/local client
// cannot choose its rate-limit bucket by sending the header itself.
export function clientIp(req,env=process.env){
  const socket=cleanIp(req.socket?.remoteAddress)||'unknown';
  const trusted=new Set(String(env.CC_REVERSE_PROXY_IPS||'').split(',').map(cleanIp).filter(Boolean));
  if(!trusted.has(socket)) return socket;
  // Only the very last element is the balancer's own append. If that one
  // does not validate, fall back to the socket -- never walk back into
  // the part of the list the client itself sent.
  const forwarded=String(req.headers?.['x-forwarded-for']||'').split(',');
  return cleanIp(forwarded.at(-1))||socket;
}

function acceptedEncoding(req){
  const offers=new Map();
  for(const part of String(req.headers?.['accept-encoding']||'').split(',')){
    const [name,...params]=part.trim().toLowerCase().split(';').map(x=>x.trim());
    if(!name) continue;
    const q=params.find(x=>x.startsWith('q='));
    offers.set(name,q?Number(q.slice(2)):1);
  }
  for(const name of ['br','gzip']) if((offers.get(name)??offers.get('*')??0)>0) return name;
  return '';
}

function publicOrigin(env){
  try{
    const u=new URL(env.TICKEROWL_PUBLIC_ORIGIN||'');
    return u.protocol==='https:'&&u.pathname==='/'&&!u.search&&!u.hash&&!u.username&&!u.password?u.origin:'';
  }catch{return ''}
}

function staticCache(pathname,searchParams){
  if(['/','/index.html','/manifest.webmanifest','/lib.mjs'].includes(pathname))
    return 'no-cache, must-revalidate';
  // Netlify cached these names immutably because index.html only references
  // them with ?v=. Keep that bargain, but do not let an unversioned direct
  // URL pin an old backup build in a browser for a year.
  if(['/app.js','/styles.css'].includes(pathname))
    return searchParams.has('v')?'public, max-age=31536000, immutable':'no-cache, must-revalidate';
  if(pathname==='/favicon.ico') return 'public, max-age=31536000, immutable';
  if(/^\/(?:fonts|flags|currency)\//.test(pathname)||['/icon-192.png','/icon-96.webp'].includes(pathname))
    return 'public, max-age=2592000';
  if(pathname.startsWith('/logos/')||['/icon-512.png','/icon-maskable-512.png'].includes(pathname))
    return 'public, max-age=604800';
  return 'no-cache, must-revalidate';
}

export function createTickerOwlServer({api,live=null,env=process.env,
    publicRoot=fileURLToPath(new URL('./public/',import.meta.url)),
    libPath=fileURLToPath(new URL('./lib.mjs',import.meta.url))}={}){
  if(!api) throw new Error('api is required');
  const root=resolve(publicRoot), origin=publicOrigin(env);
  const compressedStatic=new Map(); // path+validator+encoding; bounded below

  async function encode(req,body,headers,{cacheKey=''}={}){
    const bytes=Buffer.isBuffer(body)?body:Buffer.from(body??'');
    const encoding=bytes.length>=1024&&COMPRESSIBLE.test(headers['content-type']||'')
      ? acceptedEncoding(req):'';
    if(!encoding) return {body:bytes,headers};
    const key=cacheKey?`${cacheKey}\0${encoding}`:'';
    let out=key?compressedStatic.get(key):null;
    if(!out){
      out=encoding==='br'
        ? await brotli(bytes,{params:{[zlibConstants.BROTLI_PARAM_QUALITY]:4}})
        : await gzipAsync(bytes,{level:6});
      if(key){
        if(compressedStatic.size>=64) compressedStatic.clear();
        compressedStatic.set(key,out);
      }
    }
    return {body:out,headers:{...headers,'content-encoding':encoding,
      vary:[headers.vary,'Accept-Encoding'].filter(Boolean).join(', ')}};
  }

  async function send(req,res,status,body,headers={},options={}){
    const prepared=options.compress===false
      ? {body:Buffer.isBuffer(body)?body:Buffer.from(body??''),headers}
      : await encode(req,body,headers,options);
    res.writeHead(status,{...prepared.headers,'content-length':String(prepared.body.length)});
    res.end(req.method==='HEAD'?undefined:prepared.body);
  }
  const sendJson=(req,res,status,body,extra={},options={})=>send(req,res,status,
    typeof body==='string'?body:JSON.stringify(body),
    {'content-type':'application/json','cache-control':'no-store',
      'x-content-type-options':'nosniff','referrer-policy':'no-referrer',
      'content-security-policy':"default-src 'none'",...extra},options);

  // A mistyped page URL gets the branded 404 (same file Netlify serves
  // automatically); API/asset fetches keep the JSON shape they expect.
  async function notFound(req,res){
    if(['GET','HEAD'].includes(req.method)&&/text\/html/i.test(req.headers?.accept||'')){
      try{const body=await readFile(join(root,'404.html'));
        return send(req,res,404,body,{...SECURITY_HEADERS,
          'content-type':'text/html; charset=utf-8','cache-control':'no-cache, must-revalidate'});}
      catch{}
    }
    return sendJson(req,res,404,{error:'not found'},{},{compress:false});
  }

  const server=http.createServer(async(req,res)=>{
    try{
      const u=new URL(req.url||'/','http://tickerowl.invalid');
      const ip=clientIp(req,env);

      // Live SSE first, and only here: the relay writes the response
      // itself, so it never passes through encode()/send() above (whose
      // COMPRESSIBLE pattern would match text/event-stream and whose
      // Content-Length would end the stream), never spends the api-core
      // rate limit, and keeps its own no-store/no-transform and
      // x-accel-buffering:no headers. It gets the trusted-proxy client IP,
      // not the socket: behind Clever's load balancer the socket is the
      // balancer, so the relay's 4-per-IP cap would otherwise be a global
      // cap of 4. Without a relay /api/live falls through to api-core's
      // 204 and the client stays on REST, exactly as on Netlify.
      if(live?.handle(req,res,u,{ip})) return;

      if(u.pathname==='/api/ask'){
        // The one POST route. Body capped while reading; question never
        // logged. Its no-store response is deliberately not compressed.
        if(req.method!=='POST')
          return sendJson(req,res,405,{error:'method not allowed',fallback:true},{allow:'POST'},{compress:false});
        if(!/^application\/json\b/i.test(req.headers['content-type']||''))
          return sendJson(req,res,415,{error:'expected application/json',fallback:true},{},{compress:false});
        const chunks=[]; let size=0;
        for await (const chunk of req){
          size+=chunk.length;
          if(size>ASK_MAX_BODY_BYTES)
            return sendJson(req,res,413,{error:'request too large',fallback:true},{},{compress:false});
          chunks.push(chunk);
        }
        const r=await api.ask(Buffer.concat(chunks).toString('utf8'),{ip});
        return send(req,res,r.statusCode,r.body,{
          'content-type':'application/json','cache-control':'no-store',
          'x-content-type-options':'nosniff','referrer-policy':'no-referrer',
          'content-security-policy':"default-src 'none'",...r.headers},{compress:false});
      }

      if(!['GET','HEAD'].includes(req.method))
        return sendJson(req,res,405,{error:'method not allowed'},{allow:'GET, HEAD'},{compress:false});

      if(u.pathname.startsWith('/api/')){
        // HEAD is only for the no-upstream health route; it must not spend
        // a cold CoinGecko snapshot merely to discard the body.
        if(req.method==='HEAD'&&u.pathname!=='/api/health')
          return sendJson(req,res,405,{error:'method not allowed'},{allow:'GET'},{compress:false});
        const r=await api.handle(u.pathname,u.searchParams,{ip});
        if(!r) return sendJson(req,res,404,{error:'not found'},{},{compress:false});
        const headers={...r.headers};
        // This host has no Netlify CDN and no Varnish/Request Flow. API
        // cache policy remains exactly the Cache-Control api-core chose;
        // dropping the foreign header also prevents a later proxy from
        // inventing shared caching for the image route.
        delete headers['netlify-cdn-cache-control'];
        return send(req,res,r.statusCode,r.body,headers);
      }

      let pathname;
      try{pathname=decodeURIComponent(u.pathname)}catch{
        return sendJson(req,res,400,{error:'bad path'},{},{compress:false});
      }
      if(pathname.includes('\0')||pathname.includes('\\'))
        return sendJson(req,res,400,{error:'bad path'},{},{compress:false});

      const isLib=pathname==='/lib.mjs';
      const rel=pathname==='/'?'index.html':pathname.replace(/^\/+/,'');
      // _headers is Netlify configuration, not a public document. Dotfiles
      // (including any .env*) are never part of the UI either, and neither
      // are editor/backup/log/source-map/archive junk that fell into
      // public/ -- the same list .gitignore and the Netlify build drop.
      if(!isLib&&(rel==='_headers'||/\.(?:orig|rej|bak|swp|log|map|zip|tmp)$|~$/i.test(rel)||rel.split('/').some(part=>!part||part.startsWith('.'))))
        return notFound(req,res);
      const file=isLib?resolve(libPath):resolve(join(root,rel));
      if(!isLib&&file!==root&&!file.startsWith(root+sep))
        return notFound(req,res);

      const info=await stat(file);
      if(!info.isFile()) return notFound(req,res);
      let body=await readFile(file);
      // A backup that becomes the submitted link should not canonicalise
      // itself back to a paused Netlify site. Only the exact known origin
      // in index.html is replaced, and only for a validated HTTPS origin.
      if(origin&&(pathname==='/'||pathname==='/index.html'))
        body=Buffer.from(body.toString('utf8').split(NETLIFY_ORIGIN).join(origin));
      const etag=`"to-${info.size.toString(36)}-${Math.floor(info.mtimeMs).toString(36)}-${body.length.toString(36)}"`;
      const headers={...SECURITY_HEADERS,
        'content-type':TYPES[extname(file).toLowerCase()]||'application/octet-stream',
        'cache-control':staticCache(pathname,u.searchParams),etag,
        'last-modified':info.mtime.toUTCString()};
      const validators=String(req.headers['if-none-match']||'').split(',').map(x=>x.trim().replace(/^W\//,''));
      if(validators.includes(etag)||validators.includes('*')){
        res.writeHead(304,headers); return res.end();
      }
      return send(req,res,200,body,headers,{cacheKey:`${file}\0${etag}`});
    }catch(e){
      if(res.headersSent) return res.destroy();
      const missing=e?.code==='ENOENT'||e?.code==='ENOTDIR';
      if(missing) return notFound(req,res);
      return sendJson(req,res,500,{error:'internal error'},{},{compress:false});
    }
  });
  // Cold API work has its own 25s budget and bounded queues; Clever's load
  // balancer allows 180s. Do not let Node's defaults cut a legitimate cold
  // response, but keep idle/header sockets bounded. requestTimeout bounds
  // receiving the request, not streaming the response (verified on Node
  // 22: an SSE stream outlives it), so /api/live is not cut at 120s here.
  // The relay recycles each stream cleanly at 150s, under the balancer's
  // 180s backend timeout, and the client reconnects with backoff.
  server.requestTimeout=120000;
  server.headersTimeout=15000;
  server.keepAliveTimeout=5000;
  return server;
}

function start(){
  // Local convenience only: a gitignored .env beside this file. Clever has
  // no .env in the deployed tree and injects host variables itself; an
  // existing environment value always wins.
  try{process.loadEnvFile(fileURLToPath(new URL('./.env',import.meta.url)))}catch{}
  const port=Number(process.env.PORT||4173);
  if(!Number.isInteger(port)||port<1||port>65535) throw new Error('PORT must be a valid TCP port');
  const api=createApi({key:process.env.COINGECKO_API_KEY||'',profile:process.env.TICKEROWL_PROFILE==='1',
    cloudflareAccountId:process.env.CLOUDFLARE_ACCOUNT_ID||'',cloudflareAiToken:process.env.CLOUDFLARE_AI_TOKEN||'',
    cloudflareAiModel:process.env.CLOUDFLARE_AI_MODEL||''});
  // Persistent host only: shared CoinGecko WebSocket relay for the selected
  // token (see live-relay.mjs). Netlify has no such route; REST is the
  // fallback. The key comes from the host environment and stays in this
  // process -- a server header upstream, never a browser, URL or log line.
  const live=createLiveRelay({key:process.env.COINGECKO_API_KEY||'',
    proxy:process.env.https_proxy||process.env.HTTPS_PROXY||null});
  const server=createTickerOwlServer({api,live});
  server.listen(port,'0.0.0.0',()=>console.log(`TickerOwl listening on 0.0.0.0:${port} mode=${api.mode}`));
  for(const signal of ['SIGTERM','SIGINT'])
    process.once(signal,()=>{
      // End the SSE streams first: server.close() alone would wait on
      // them forever, and Clever would have to SIGKILL the instance.
      // In-flight API/static requests still finish normally.
      live.close();
      server.close(()=>process.exit(0));
    });
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href) start();
