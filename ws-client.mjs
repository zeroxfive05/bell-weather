// Minimal dependency-free WebSocket client (RFC 6455) for one upstream:
// TLS (optionally through an env CONNECT proxy for local dev), header auth,
// text frames, fragmentation, ping->pong, close. No permessage-deflate.
import net from 'node:net'; import tls from 'node:tls'; import crypto from 'node:crypto';

// Upstream clock minus ours, from the upgrade response Date header (the
// TLS is to the origin, tunnel or not). Reading timestamps are upstream
// too, so comparing them in upstream time is the honest staleness test
// even when the host clock is off. No header, junk, or an absurd skew
// means no calibration -- never a guessed one.
export function clockOffsetFromHead(head,nowMs=Date.now()){
 const t=Date.parse(head.match(/^date:\s*(.+)$/im)?.[1]||'');
 const off=t-nowMs;
 return Number.isFinite(off)&&Math.abs(off)<=15*60000?off:0;
}

function tunnel(host,port,proxy){
 return new Promise((resolve,reject)=>{
  const p=new URL(proxy);
  const s=net.connect(Number(p.port||3128),p.hostname,()=>{
   const auth=p.username?`Proxy-Authorization: Basic ${Buffer.from(decodeURIComponent(p.username)+':'+decodeURIComponent(p.password)).toString('base64')}\r\n`:'';
   s.write(`CONNECT ${host}:${port} HTTP/1.1\r\nHost: ${host}:${port}\r\n${auth}\r\n`);});
  let buf=Buffer.alloc(0);
  const on=d=>{buf=Buffer.concat([buf,d]);const i=buf.indexOf('\r\n\r\n');if(i<0)return;
   s.off('data',on);const status=buf.subarray(0,i).toString().split('\r\n')[0];
   if(!/ 200 /.test(status)){s.destroy();return reject(new Error('proxy refused'))}
   resolve(s);};
  s.on('data',on);s.on('error',reject);
  s.setTimeout(15000,()=>{s.destroy();reject(new Error('proxy timeout'))});
 });}

export async function connectWebSocket(url,{headers={},proxy=null,onMessage,onClose,idleMs=60000}={}){
 const u=new URL(url),host=u.hostname,port=Number(u.port||443);
 const raw=proxy?await tunnel(host,port,proxy):null;
 const sock=await new Promise((resolve,reject)=>{
  const t=tls.connect(raw?{socket:raw,servername:host}:{host,port,servername:host},()=>resolve(t));
  t.on('error',reject);t.setTimeout(15000,()=>{t.destroy();reject(new Error('tls timeout'))});
 });
 sock.setTimeout(0);
 const key=crypto.randomBytes(16).toString('base64');
 const accept=crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
 sock.write(`GET ${u.pathname}${u.search} HTTP/1.1\r\nHost: ${host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n`+
  `Sec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\n`+
  Object.entries(headers).map(([k,v])=>`${k}: ${v}\r\n`).join('')+'\r\n');
 let buf=Buffer.alloc(0),upgraded=false,frag=null,closed=false;
 const sendFrame=(op,payload)=>{
  if(closed)return;
  const data=Buffer.isBuffer(payload)?payload:Buffer.from(String(payload));
  const mask=crypto.randomBytes(4);
  let head;
  if(data.length<126)head=Buffer.from([0x80|op,0x80|data.length]);
  else if(data.length<65536){head=Buffer.alloc(4);head[0]=0x80|op;head[1]=0x80|126;head.writeUInt16BE(data.length,2)}
  else{head=Buffer.alloc(10);head[0]=0x80|op;head[1]=0x80|127;head.writeBigUInt64BE(BigInt(data.length),2)}
  const masked=Buffer.from(data);for(let i=0;i<masked.length;i++)masked[i]^=mask[i%4];
  sock.write(Buffer.concat([head,mask,masked]));};
 const api={clockOffsetMs:0,send:text=>sendFrame(1,text),
  close:()=>{try{sendFrame(8,Buffer.alloc(0))}catch{} closed=true;setTimeout(()=>sock.destroy(),250)}};
 return await new Promise((resolve,reject)=>{
  // TLS had a timeout, the upgrade did not: a silent handshake hung
  // connecting forever and the relay could never reconnect.
  const handshake=setTimeout(()=>{sock.destroy();reject(new Error('upgrade timeout'))},15000);
  const fail=e=>{clearTimeout(handshake);if(!upgraded)reject(e);else if(!closed){closed=true;onClose?.({error:String(e?.message||e)})}};
  sock.on('error',fail);
  sock.on('close',()=>{clearTimeout(handshake);if(upgraded&&!closed){closed=true;onClose?.({})}else if(!upgraded)reject(new Error('closed before upgrade'))});
  sock.on('data',d=>{
   buf=Buffer.concat([buf,d]);
   if(!upgraded){
    const i=buf.indexOf('\r\n\r\n');
    if(i<0){if(buf.length>65536){sock.destroy();reject(new Error('upgrade too large'))}return}
    const head=buf.subarray(0,i).toString();buf=buf.subarray(i+4);
    const status=Number(head.match(/^HTTP\/1\.1 (\d+)/)?.[1]||0);
    if(status!==101){sock.destroy();const e=new Error('upgrade HTTP '+status);e.status=status;return reject(e)}
    if(!head.toLowerCase().includes('sec-websocket-accept: '+accept.toLowerCase())){sock.destroy();return reject(new Error('bad accept'))}
    upgraded=true;clearTimeout(handshake);api.clockOffsetMs=clockOffsetFromHead(head);
    // The upstream pings every few seconds (measured), so a minute of
    // silence is a half-open socket, not a quiet market. Destroy it so
    // the relay reconnects instead of believing a dead stream forever.
    if(idleMs>0){sock.setTimeout(idleMs);sock.once('timeout',()=>sock.destroy())}
    resolve(api);}
   for(;;){
    if(buf.length<2)return;
    const fin=buf[0]>>7,op=buf[0]&0x0f,masked=buf[1]>>7;let len=buf[1]&0x7f,off=2;
    if(len===126){if(buf.length<4)return;len=buf.readUInt16BE(2);off=4}
    else if(len===127){if(buf.length<10)return;len=Number(buf.readBigUInt64BE(2));off=10}
    if(len>1_000_000){sock.destroy();return fail(new Error('frame too large'))}
    const maskKey=masked?buf.subarray(off,off+4):null;if(masked)off+=4;
    if(buf.length<off+len)return;
    let payload=Buffer.from(buf.subarray(off,off+len));buf=buf.subarray(off+len);
    if(maskKey)for(let i=0;i<payload.length;i++)payload[i]^=maskKey[i%4];
    if(op===9){sendFrame(10,payload);continue}
    if(op===10)continue;
    if(op===8){closed=true;onClose?.({code:payload.length>=2?payload.readUInt16BE(0):1005,
      reason:payload.subarray(2).toString().slice(0,200)});sock.destroy();return}
    if(op===0){if(frag){frag.bytes+=payload.length;
      if(frag.bytes>1_000_000){sock.destroy();return fail(new Error('message too large'))}
      frag.parts.push(payload);if(fin){const m=Buffer.concat(frag.parts).toString();frag=null;onMessage?.(m)}}continue}
    if(op===1||op===2){if(!fin){frag={parts:[payload],bytes:payload.length};continue}onMessage?.(payload.toString())}
   }});
 });}
