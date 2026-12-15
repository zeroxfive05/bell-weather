import test from 'node:test'; import assert from 'node:assert/strict'; import {readFileSync} from 'node:fs';
const js=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
test('Owl settings answer matches theme menu in 12 languages',()=>{
 const rows=[...js.matchAll(/^\s*settings:'([^']+)',/gm)].map(m=>m[1]);
 assert.equal(rows.length,12);
 for(const r of rows){assert.ok(!/footer|rodapé|页脚|フッター|푸터|फ़ुटर|pied de page|alt bilgide|ท้ายหน้า|cuối trang|en el pie/i.test(r),r); assert.ok(r.includes('USD'))}
 assert.match(rows[0],/System, Light and Dark/); assert.match(rows[0],/menu on phones/);
 assert.equal([...html.matchAll(/20261215aj/g)].length,2);
});
