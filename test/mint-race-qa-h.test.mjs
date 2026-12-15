import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');

test('a pending mint never hijacks an input the user has moved on from',async()=>{
 // QA-H B109 (PNG gap-b109-pc-mint-header-race): header showed "Tesla"
 // while the page had navigated to Anthropic. mintSeq only covered a
 // second mint; goMint navigated before the caller re-checked its input.
 const start=app.indexOf('let mintSeq=0;');
 const src=app.slice(start,app.indexOf('\n',app.indexOf("return 'found'}",start)));
 let navigated=null,selected=null,poolsExpanded=true,chartError=true,mintConfirmed=null;
 const resolveMint=async()=>({status:'found',asset:{id:'ant'}});
 const goView=v=>{navigated=v};
 const goMint=eval(src+';goMint');
 assert.equal(await goMint('MINT',()=>false),'stale');
 assert.equal(navigated,null,'stale mint navigated');
 assert.equal(selected,null);
 assert.equal(await goMint('MINT',()=>true),'found');
 assert.equal(navigated,'asset');
 assert.equal(selected,'ant');
 // Both real callers pass their own current-input check.
 assert.ok(app.includes('goMint(mi.mint,()=>input.isConnected&&input.value===raw)'));
 assert.ok(app.includes('goMint(mi.mint,()=>hsInput.value===raw)'));
 assert.equal((app.match(/goMint\(mi\.mint/g)||[]).length,2);
});

test('Spanish live line keeps las pools like the rest of the sentence',()=>{
 assert.ok(app.includes('puede ir detrás de las pools; cubre a todos los emisores'));
 assert.ok(!app.includes('detrás de los pools'));
});
