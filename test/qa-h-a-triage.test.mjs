// QA h triase (item 45 + 82/93): aturan app yang dituduh harness basi.
// Nol perubahan runtime — tes ini mengunci perilaku yang sudah benar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {summarizePools, marketStatus, lastSessionClose, sinceLastCloseDrift} from '../lib.mjs';

const TUTUP = new Date('2026-12-19T10:00:00+07:00'); // Jumat 22:00 New York
const pool = (reserve, price, n) => ({address: 'p' + n, reserve, price, volume24h: 0, change24h: 0});

test('82/93: pool kedua di bawah 25% utama = pools_single; 30% = terbanding', () => {
  assert.equal(marketStatus(TUTUP).open, false);
  // Bentuk persis fixture qa-h lama: utama US$5 rb, kedua lantai US$1 rb.
  const tunggal = summarizePools([pool(5000, 101, 1), pool(1000, 100.5, 2)], 100, marketStatus(TUTUP));
  assert.equal(tunggal.veryThin, true);
  assert.equal(tunggal.reasons[2], 'pools_single');
  assert.ok(tunggal.afterHours, 'after-hours tetap ada saat tutup + pembanding');
  const terbanding = summarizePools([pool(5000, 101, 1), pool(1500, 100.5, 2)], 100, marketStatus(TUTUP));
  assert.equal(terbanding.veryThin, true);
  assert.notEqual(terbanding.reasons[2], 'pools_single');
  assert.equal(terbanding.referenceKind, 'coingecko_rwa_aggregate');
});

test('82/93: ceiling 6/7 hanya tutup + pembanding luar + pool terbanding', () => {
  const js = fs.readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.ok(js.includes("m.open||!hasOutsideRef(s)||s.reasons?.[2]==='pools_single'?'':`<small class=\"v-score-ceiling\">"),
    'syarat ceiling berubah — perbarui triase, jangan longgarkan harness diam-diam');
});

test('45: drift null saat buka; fixture tutup +2% persis dari close terjadwal', () => {
  const close = lastSessionClose(TUTUP).getTime(), akhir = TUTUP.getTime(), base = 100;
  const points = [];
  for (let i = 0; i <= 60; i++) points.push([Math.round(close - 30 * 864e5 + 30 * 864e5 * i / 60), base * (0.99 + 0.01 * i / 60), 0]);
  points.push([akhir, base * 1.02, 0]);
  const d = sinceLastCloseDrift(points, TUTUP);
  assert.ok(d, 'drift fixture harus ada');
  assert.equal(Date.parse(d.pointAt), close);
  assert.ok(Math.abs(d.driftPct - 2) < 1e-9, 'drift=' + d.driftPct);
  assert.equal(sinceLastCloseDrift(points, new Date('2026-12-14T15:00:00Z')), null); // sesi buka
});

test('73 + kecil-77: pager hanya pages>1; logo detail .v-avatar, bukan .v-logo', () => {
  const js = fs.readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.ok(js.includes('${d.pages>1?`<div class="cat-pager">'));
  assert.ok(js.includes('class="avatar v-avatar"'));
  assert.ok(!js.includes('class="v-logo"'), '.v-logo muncul lagi di markup');
});
