import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs';
const js=fs.readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');
test('session card two balanced halves, refresh note true',()=>{
 assert.ok(js.includes('class="session-main"')&&js.includes('class="session-side"'));
 assert.ok(css.includes('.session-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)'));
 assert.ok(js.includes("visibilityState==='visible'&&navigator.onLine)load(true)},120000)"));
});
