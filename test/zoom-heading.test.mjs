import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');

test('news/wallet/watch/ask do not jump h1 to h3',()=>{
 // Footer nav titles, watch sections and Owl answer titles were h3 under
 // a lone page h1 (a11y audit 2026-12-15). All are top-level sections.
 const foot=[...app.matchAll(/<nav aria-label="\$\{esc\(t\.foot\w+\)\}"><h(\d)>/g)]
  .map(m=>+m[1]);
 assert.deepEqual(foot,[2,2,2]);
 assert.match(app,/<h2 class="watch-sec">/);
 const ask=app.slice(app.indexOf('function askAnswerHTML'),
  app.indexOf('function renderAsk'));
 assert.ok(!/<h3>/.test(ask),'Owl answer heading back to h3');
 assert.ok((ask.match(/<h2>/g)||[]).length>=8);
 // Look pinned: class sizes stay, global h1,h2 line-height/text-wrap undone.
 assert.ok(!/\.foot-grid h3|\.ask-a h3/.test(css));
 assert.match(css,/\.foot-grid h2,\.watch-sec,\.ask-a h2\{line-height:inherit;text-wrap:wrap\}/);
 assert.match(css,/\.ask-a h2\{margin:0 0 8px;font-size:15\.5px\}/);
});

test('zoom is not blocked and menus stay inside the viewport',()=>{
 const meta=html.match(/name="viewport" content="([^"]*)"/)[1];
 assert.ok(!/user-scalable=no|maximum-scale/.test(meta),meta);
 assert.match(css,/\.lang-menu\{[^}]*width:min\(280px,calc\(100vw - 32px\)\)/);
 assert.match(css,/\.menu-panel\{[^}]*width:min\(384px,92vw\)/);
 // The only >=260px fixed widths: a table inside its own scroll box
 // (min-width:0 on phones) and the desktop loading pill (151px phones).
 assert.match(css,/\.crypto-scroll\{overflow-x:auto/);
 assert.match(css,/\.crypto-dyn\{min-width:0!important/);
 assert.match(css,/#market\.pill:empty\{width:151px\}/);
});
