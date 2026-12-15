import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {agendaCoverage,upcomingAgenda} from '../lib.mjs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');
const LANGS=['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th'];
const dict=name=>app.split('\n').find(l=>l.startsWith('const '+name+'={'));

test('agenda coverage is read off the date tables, series by series',()=>{
 assert.deepEqual(agendaCoverage(),{fomc:'2028-01-26',cpi:'2027-12-10',
  nfp:'2027-12-03',ppi:'2027-12-15',nyse:'2028-12-25'});
 // The gap the note exists for: 2028 lists NYSE closures (and one FOMC)
 // but no BLS release, so an unlabelled calendar looked like "nothing on".
 const y2028=upcomingAgenda(new Date('2028-01-01T12:00:00Z'),300);
 assert.ok(y2028.some(e=>e.kind==='holiday'));
 assert.ok(!y2028.some(e=>['cpi','nfp','ppi'].includes(e.kind)));
 assert.match(app,/agendaView,agendaCoverage,/); // imported, not retyped
 const d=dict('AGENDA_COVERAGE');
 for(const l of LANGS) assert.match(d,new RegExp('\\b'+l+':'),l);
 for(const k of ['fomc','cpi','nfp','ppi','nyse'])
  assert.equal(d.split('{'+k+'}').length-1,12,k);
 assert.match(app,/T12:00:00Z'\)\.toLocaleDateString\(LOCALES\[lang\],\{timeZone:'UTC'/);
 assert.match(app,/\$\{esc\(agendaCoverageNote\(\)\)\}<\/p>`;\n box\.querySelectorAll\('\[data-cal-range\]'\)/);
 assert.match(app,/case 'newsagenda':[^\n]*agendaCoverageNote\(\)/);
});

test('Learn sources name every production source, in Learn and Owl',()=>{
 const d=dict('LEARN_SOURCES_MORE');
 for(const l of LANGS) assert.match(d,new RegExp('\\b'+l+':'),l);
 for(const name of ['CoinGecko','Jupiter','SEC EDGAR','BLS','NYSE','Cloudflare'])
  assert.ok(d.split(name).length-1>=12,name+' in all 12');
 assert.ok(d.split('Federal Reserve').length-1>=10); // es/id keep the name too; no language drops the Fed
 assert.match(app,/\$\{t\.sourcesBody\} \$\{esc\(LEARN_SOURCES_MORE\[lang\]/);
 assert.match(app,/case 'source': return p\(t\.sourcesBody\+' '\+\(LEARN_SOURCES_MORE\[lang\]/);
 // Legacy ECB/Frankfurter FX is 404 in production, so it is not claimed.
 assert.ok(!/ECB|Frankfurter/.test(d));
});

test('Learn heading order is h1 then h2 then h3, look pinned in CSS',()=>{
 const a=app.indexOf('function renderMethod(){');
 const seg=app.slice(a,app.indexOf('const scrollToId=',a));
 // Learn is rendered while hidden on other views, so its title is only
 // the page h1 on Learn itself; elsewhere the same styled title is an h2.
 const title="<${view==='learn'?'h1':'h2'} class=\"page-h1\">";
 assert.equal(seg.split(title).length-1,1);
 assert.equal(seg.split('<h1').length-1,0);
 assert.equal(seg.split('<h2>').length-1,10); // 7 section heads + sources/limits/privacy
 assert.equal(seg.split('<h3>').length-1,1);  // one template, three why cards
 assert.ok(!seg.includes('<h4>'));
 assert.ok(seg.indexOf(title)<seg.indexOf('<h2>'));
 assert.ok(seg.indexOf('<h2>')<seg.indexOf('<h3>'));
 // Global h1,h2 line-height/text-wrap and global h3 letter-spacing would
 // otherwise change the rendered look under the correct tags.
 assert.match(css,/\.lr-sec-head h2\{font-size:19px;letter-spacing:-\.02em;font-weight:600;line-height:inherit;text-wrap:wrap\}/);
 assert.match(css,/\.lr-card>h2\{font-size:17px;letter-spacing:-\.02em;font-weight:600;line-height:inherit;text-wrap:wrap;margin-bottom:7px\}/);
 assert.match(css,/\.lr-why h3\{font-size:15\.5px;font-weight:600;line-height:1\.35;letter-spacing:inherit;margin-bottom:5px\}/);
 assert.match(css,/\.lr-sec-head h2\{font-size:20px\}/);
 assert.match(css,/\.lr-why h3\{font-size:16\.5px\}/);
 assert.match(css,/\.lr-card>h2\{font-size:18px\}/);
 assert.ok(!/\.lr-sec-head h3|\.lr-card>h3|\.lr-why h4/.test(css));
});
