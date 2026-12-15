import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {upcomingAgenda,agendaView,AGENDA_SOURCES} from '../lib.mjs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');

test('agenda holiday stays all New York day and empty ranges are not offered',()=>{
 const noon=new Date('2026-12-25T17:00:00Z'); // 12:00 New York
 const all=upcomingAgenda(noon,300);
 assert.equal(all[0].date,'2026-12-25'); assert.equal(all[0].today,true);
 assert.equal(all[0].inMinutes,0);
 assert.ok(!upcomingAgenda(new Date('2026-12-26T05:00:00Z'),300).some(e=>e.date==='2026-12-25'));
 const late=new Date('2027-02-27T17:00:00Z'),v=agendaView(upcomingAgenda(late,300),'month',late);
 assert.equal(v.selected,'all'); assert.deepEqual(v.ranges.map(x=>x[0]),['all']);
 for(const u of Object.values(AGENDA_SOURCES)) assert.match(u,/^https:\/\/(www\.)?(federalreserve|bls|nyse)\.(gov|com)\//);
});
test('agenda consumers never say in 0 minutes or move an all-day date',()=>{
 const soonStart=app.indexOf('function renderSoon()'),soon=app.slice(soonStart,app.indexOf('\n}\n',soonStart)+3);
 assert.ok(soonStart>=0&&soon.includes('box.innerHTML'));
 // Today branch is the plain today word only; the countdown lives solely
 // in the else branch, so an all-day event today can never say "in 0
 // minutes". Exactly one countdown in renderSoon keeps a second,
 // unguarded one from creeping back in beside it.
 assert.match(soon,/const soonIn=e\.today\?\(AGENDA_TODAY\[lang\]\|\|AGENDA_TODAY\.en\):fill\(t\.agendaIn,\{ago:countdown\(e\.inMinutes\)\}\);/);
 assert.equal((soon.match(/countdown\(/g)||[]).length,1);
 assert.match(soon,/<b>\$\{esc\(label\)\}<\/b><small>\$\{esc\(when\)\}<span class=\"soon-meta-in\"> · \$\{esc\(soonIn\)\}<\/span><\/small>/); // label and meta escaped
 assert.match(soon,/<span class=\"soon-why\">[^<]*\$\{esc\(soonWhy\)\}/); assert.match(soon,/<span class=\"soon-in\">[^<]*\$\{esc\(soonIn\)\}/);
 assert.match(app,/e\.et\?t\.agendaYourTime:t\.calAllDay/); // rail
 assert.match(app,/timeZone:'America\/New_York',weekday:'short',month:'short',day:'numeric'\}\)\)\} · \$\{esc\(e\.et/);
 assert.match(app,/renderMethod\(\);renderAgenda\(\);renderSoon\(\);renderFooter\(\)/); // static, API-independent
});
test('Learn labels the example clocks and discloses the Owl model send',()=>{
 assert.match(app,/a\?\.live\?\.at\|\|a\?\.freshness\?\.poolsFetchedAt/);
 assert.match(app,/s&&freshLine\(a\)/);
 const dict=app.match(/const LEARN_PRIVACY_AI=\{([^}]*)\}/)[1];
 for(const l of ['en','id','es','pt','vi','zh','ja','ko','hi','fr','tr','th']) assert.match(dict,new RegExp(`\\b${l}:`));
});
test('footer attribution logos and external links are complete and safe',()=>{
 for(const f of ['coingecko-api-light.svg','coingecko-api-dark.svg','geckoterminal-light.svg','geckoterminal-dark.svg'])
  assert.ok(existsSync(new URL('../public/logos/'+f,import.meta.url)),f);
 assert.match(css,/html\[data-theme=light\] \.logo-dark,html\[data-theme=dark\] \.logo-light\{display:none\}/);
 const footer=app.slice(app.indexOf('function renderFooter'),app.indexOf('function assetFaqHTML'));
 for(const u of ['https://www.coingecko.com/en/api','https://www.geckoterminal.com','https://github.com/zeroxfive05/bell-weather','https://jup.ag/swap','https://xstocks.fi/'])
  assert.ok(footer.includes(u),u);
 assert.ok(!/target="_blank"(?![^>]*rel="noopener noreferrer")/.test(footer));
 assert.ok(!footer.includes('scrollY-84'));
 assert.match(footer,/el\.scrollIntoView/);
});
