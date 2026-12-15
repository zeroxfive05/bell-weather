import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
const between=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);
  assert.ok(i>=0&&j>i,`${a} .. ${b}`);return s.slice(i,j)};

test('a11y: fresh-check and SSE renders restore keyboard focus',async()=>{
  const js=await read('public/app.js');
  // Fixture Chromium 2026-12-15: both renders dropped focus to BODY, so
  // the next Tab restarted at the top -- on an active pool, per trade.
  // load() already had the pattern; these two paths must keep it too,
  // capturing before render() destroys the node and restoring after.
  const fresh=between(js,'function requestFresh(','// Live selected token');
  const live=between(js,'function ensureLive(',"document.addEventListener('visibilitychange'");
  for(const [name,fn] of [['fresh',fresh],['sse',live]]){
    const cap=fn.indexOf('f=captureFocus()'),ren=fn.indexOf('render()',cap),
      back=fn.indexOf('restoreFocus(f)',ren);
    assert.ok(cap>=0&&ren>cap&&back>ren,`${name}: capture < render < restore`);
  }
  // QA-J C079/C117 moved the restore into restoreFocus(); the helper
  // must still do the old inline restore (same selector, preventScroll)
  // and only add revealing a focus the restored scroll left off screen.
  const helper=between(js,'function restoreFocus(','\nfunction userBusy()');
  assert.ok(helper.includes('const e=document.querySelector(sel)'),
    'restoreFocus looks the captured selector up again');
  assert.ok(helper.includes('e.focus({preventScroll:true})'),
    'restoreFocus keeps the preventScroll restore');
  assert.ok(helper.includes("e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})"),
    'restoreFocus reveals an off-screen focus');
  // The B342 defer stays: typing defers the live paint, never drops it.
  assert.match(live,/if\(userBusy\(\)\)\{liveRenderTimer=setTimeout\(show,800\);return\}/);
});

test('a11y: amount slider arrow keys always move',async()=>{
  const js=await read('public/app.js');
  const step=Number(js.match(/<input id="amount" type="range" min="0" max="1000" step="(\d+)"/)?.[1]);
  assert.ok(step>0,'range step present');
  // Same formulas as app.js (asserted, so a formula change fails here
  // instead of silently testing stale math): log scale rounded to two
  // significant figures, then setAmount pulls the slider back to the
  // canonical position. step 1 stuck at most positions, 5 at a few.
  assert.ok(js.includes('const fromSlider=v=>{const raw=10*Math.pow(10000,v/1000),mag=Math.pow(10,Math.floor(Math.log10(raw))-1);return Math.max(10,Math.min(100000,Math.round(raw/mag)*mag))}'));
  assert.ok(js.includes('const toSlider=v=>Math.round(Math.log(v/10)/Math.log(10000)*1000)'));
  const fromSlider=v=>{const raw=10*Math.pow(10000,v/1000),mag=Math.pow(10,Math.floor(Math.log10(raw))-1);return Math.max(10,Math.min(100000,Math.round(raw/mag)*mag))};
  const toSlider=v=>Math.round(Math.log(v/10)/Math.log(10000)*1000);
  const canonical=[...new Set(Array.from({length:1001},(_,v)=>fromSlider(v)))];
  for(const amount of canonical){
    const pos=toSlider(amount);
    if(amount<100000) assert.ok(fromSlider(Math.min(1000,pos+step))>amount,
      `ArrowRight stuck at ${amount} (pos ${pos}, step ${step})`);
    if(amount>10) assert.ok(fromSlider(Math.max(0,pos-step))<amount,
      `ArrowLeft stuck at ${amount} (pos ${pos}, step ${step})`);
  }
});

test('CLS: other views get the tall shell, list order, no early footer',async()=>{
  const [js,css]=await Promise.all([read('public/app.js'),read('public/styles.css')]);
  // Measured 2026-12-15 (450 ms /api/assets): phone list CLS 0.68,
  // ask/watch/news/wallet 0.11-0.18 with the old short #notice skeleton.
  const shell=between(js,'// Other views get the same shell rule','return}renderNotice()');
  assert.match(shell,/skeleton sk-status/);
  assert.match(shell,/skel-blocks sk-page" aria-hidden="true"/);
  assert.match(shell,/aria-label="\$\{esc\(T\[lang\]\.loading\)\}"/);
  assert.doesNotMatch(shell,/sk-row/);
  assert.match(css,/\.sk-page\{min-height:calc\(100dvh - 200px\)\}/);
  assert.match(css,/body\[data-view=list\] #coin\{order:3\}/);
  assert.match(css,/main\[aria-busy=true\] \.fine\{display:none\}/);
  assert.match(css,/body:has\(main\[aria-busy=true\]\) #siteFooter\{display:none\}/);
  // Error state is not busy, so the footer and retry still exist offline.
  assert.ok(js.includes("setAttribute('aria-busy',String(!data&&loadState!=='error'))"));
});

test('a11y: light up/down and muted lines meet 4.5:1, forced-colors segs differ',async()=>{
  const css=await read('public/styles.css');
  const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)
      .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    return .2126*c[0]+.7152*c[1]+.0722*c[2]};
  const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)];
    return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  // Effective light palette: cream --soft, then the a11y --up/--down
  // override last. Was 4.47/4.27:1 on --soft (chips, pill, preview).
  const soft=css.match(/:root,html\[data-theme=light\]\{--paper:#f6f3ec;[^}]*--soft:(#[0-9a-f]{6})/)?.[1];
  const [,up,down]=css.match(/html\[data-theme=light\]\{--up:(#[0-9a-f]{6});--down:(#[0-9a-f]{6})\}/)??[];
  assert.ok(soft&&up&&down,'light palette found');
  assert.ok(css.lastIndexOf(`--up:${up}`)>css.indexOf('--up:#0a7a4b'),'override wins');
  assert.ok(ratio(up,soft)>=4.5,`up ${up} on ${soft} = ${ratio(up,soft).toFixed(2)}`);
  assert.ok(ratio(down,soft)>=4.5,`down ${down} on ${soft} = ${ratio(down,soft).toFixed(2)}`);
  // Opacity took the fresh line to 3.96:1 and agenda counts to 3.7:1;
  // the full-opacity rules must come after the dimmed ones.
  assert.ok(css.lastIndexOf('.fresh-line{opacity:1')>css.indexOf('opacity:.82'));
  assert.ok(css.lastIndexOf('.cal-seg-btn small{opacity:1}')>css.lastIndexOf('opacity:.85'));
  // Forced colors: ID-scoped on/off, after the ID colour rules it must
  // beat, or on and off paint identically again.
  // Every forced-colors block, brace-counted: a later small block (score
  // chevron/chip) must not hide the segs block, and rules outside any
  // forced-colors block never count.
  const forcedBlocks=[];for(let i=css.indexOf('@media(forced-colors:active)');i>=0;
      i=css.indexOf('@media(forced-colors:active)',i+1)){
    let d=0,j=css.indexOf('{',i);const start=j;
    for(;j<css.length;j++){if(css[j]==='{')d++;else if(css[j]==='}'&&--d===0)break}
    forcedBlocks.push({at:i,text:css.slice(start,j+1)})}
  const forced=forcedBlocks.map(b=>b.text).join('\n');
  assert.match(forced,/#d-summary \.v-segs:is\(\.calm,\.careful,\.wait\) i\.on\{background:CanvasText\}/);
  assert.match(forced,/#d-summary \.v-segs i\.off\{background:Canvas\}/);
  assert.match(forced,/text-decoration:underline/);
  assert.ok(forcedBlocks.find(b=>/#d-summary \.v-segs:is/.test(b.text))?.at>
    css.indexOf('#d-summary .v-segs.wait i.on{background:var(--down)}'));
});
