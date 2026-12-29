// The expected values were recorded from the old calculator's backend (POST /bagrut/ action=calculate) on
// 28 Dec 2026, so the new in-site calculator gives the same answers the college's visitors got before.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate, canonical, bonusFor } from '../src/lib/bagrut.js';

const S = (name, units, grade) => ({ id: name, name, units, grade });
const run = (rows, sector) => {
  const r = calculate(rows, sector);
  return { avg: r.average.toFixed(2), units: r.totalUnits, used: r.subjects.filter((s) => s.status !== 'dropped').map((s) => s.name).join('|'), red: r.reducedId,
    bonus: Object.fromEntries(r.subjects.map((s) => [s.name, s.bonus])) };
};

test('full certificate, electives dropped to maximise', () => {
  const r = run([S('מתמטיקה', 5, 80), S('אנגלית', 5, 80), S('הבעה עברית', 2, 80), S('היסטוריה', 2, 80), S('אזרחות', 2, 80), S('ספרות', 2, 80), S('תנ"ך', 2, 80), S('פיזיקה', 5, 80), S('ביולוגיה', 4, 80), S('מדעי המחשב', 10, 80), S('פסיכולוגיה', 3, 80), S('מדעי הטכנולוגיה', 5, 80)], 'jewish');
  assert.equal(r.avg, '100.24'); assert.equal(r.units, 21);
  assert.equal(r.used, 'מתמטיקה|אנגלית|הבעה עברית|היסטוריה|אזרחות|פיזיקה');
  assert.deepEqual(r.bonus, { 'מתמטיקה': 35, 'אנגלית': 25, 'הבעה עברית': 0, 'היסטוריה': 0, 'אזרחות': 0, 'ספרות': 0, 'תנ"ך': 0, 'פיזיקה': 25, 'ביולוגיה': 10, 'מדעי המחשב': 0, 'פסיכולוגיה': 0, 'מדעי הטכנולוגיה': 20 });
});

test('3-unit core, one elective needed to reach 20 units', () => {
  const r = run([S('מתמטיקה', 3, 90), S('אנגלית', 3, 90), S('הבעה עברית', 3, 90), S('היסטוריה', 2, 90), S('אזרחות', 2, 90), S('ספרות', 2, 90), S('תנ"ך', 2, 90), S('כימיה', 5, 70)], 'jewish');
  assert.equal(r.avg, '91.25'); assert.equal(r.units, 20);
  assert.equal(r.used, 'מתמטיקה|אנגלית|הבעה עברית|היסטוריה|אזרחות|ספרות|כימיה');
});

test('4-unit bonuses and a 10-unit subject kept for its grade', () => {
  const r = run([S('מתמטיקה', 4, 70), S('אנגלית', 4, 70), S('הבעה עברית', 2, 70), S('היסטוריה', 2, 70), S('אזרחות', 2, 70), S('ביולוגיה', 4, 70), S('פיזיקה', 5, 95), S('מדעי המחשב', 10, 95)], 'jewish');
  assert.equal(r.avg, '90.69'); assert.equal(r.units, 29);
  assert.equal(r.used, 'מתמטיקה|אנגלית|הבעה עברית|היסטוריה|אזרחות|פיזיקה|מדעי המחשב');
  assert.equal(r.bonus['מתמטיקה'], 12.5); assert.equal(r.bonus['אנגלית'], 12.5); assert.equal(r.bonus['ביולוגיה'], 10);
});

test('arab sector: Arabic +25, Hebrew +20, mandatory set differs', () => {
  const r = run([S('מתמטיקה', 5, 85), S('אנגלית', 5, 85), S('ערבית', 5, 85), S('עברית', 5, 85), S('היסטוריה', 2, 85), S('אזרחות', 2, 85), S('מורשת דת ואסלאם', 2, 85), S('פיזיקה', 5, 85)], 'arab');
  assert.equal(r.avg, '107.41'); assert.equal(r.units, 29);
  assert.equal(r.used, 'מתמטיקה|אנגלית|ערבית|עברית|היסטוריה|אזרחות|פיזיקה');
  assert.equal(r.bonus['ערבית'], 25); assert.equal(r.bonus['עברית'], 20);
});

test('below 20 units everything counts', () => {
  const r = run([S('מתמטיקה', 3, 60), S('אנגלית', 3, 60), S('הבעה עברית', 2, 60)], 'jewish');
  assert.equal(r.avg, '60.00'); assert.equal(r.units, 8);
  assert.equal(calculate([S('מתמטיקה', 3, 60)], 'jewish').complete, false);
});

test('no bonus under 60, 60 itself still gets it', () => {
  const r = run([S('מתמטיקה', 5, 60), S('אנגלית', 5, 59), S('הבעה עברית', 2, 80), S('היסטוריה', 2, 80), S('אזרחות', 2, 80), S('פיזיקה', 5, 60), S('כימיה', 5, 59), S('ביולוגיה', 5, 100)], 'jewish');
  assert.equal(r.avg, '89.29'); assert.equal(r.units, 21);
  assert.equal(r.bonus['מתמטיקה'], 35); assert.equal(r.bonus['אנגלית'], 0); assert.equal(r.bonus['כימיה'], 0);
});

test('Hebrew expression counted as 2 units when that helps', () => {
  const weak = run([S('מתמטיקה', 5, 90), S('אנגלית', 5, 90), S('הבעה עברית', 3, 60), S('היסטוריה', 2, 90), S('אזרחות', 2, 90), S('פיזיקה', 5, 90)], 'jewish');
  assert.equal(weak.avg, '107.38'); assert.equal(weak.units, 21); assert.equal(weak.red, 'הבעה עברית');
  const strong = run([S('מתמטיקה', 5, 90), S('אנגלית', 5, 90), S('הבעה עברית', 3, 100), S('היסטוריה', 2, 90), S('אזרחות', 2, 90), S('פיזיקה', 5, 90)], 'jewish');
  assert.equal(strong.avg, '111.19'); assert.equal(strong.red, 'הבעה עברית');
  const ar = run([S('מתמטיקה', 4, 80), S('אנגלית', 4, 80), S('ערבית', 3, 80), S('עברית', 3, 80), S('היסטוריה', 2, 80), S('אזרחות', 2, 80), S('מורשת דת ואסלאם', 2, 80), S('ביולוגיה', 4, 80), S('כימיה', 4, 80)], 'arab');
  assert.equal(ar.avg, '87.20'); assert.equal(ar.units, 25); assert.equal(ar.red, 'עברית');
  // only a 3-unit Hebrew subject is reducible: 4 and 5 units are counted in full (recorded: 109.13 / 109.58)
  const base = (h) => [S('מתמטיקה', 5, 95), S('אנגלית', 5, 95), h, S('היסטוריה', 2, 95), S('אזרחות', 2, 95), S('פיזיקה', 5, 95)];
  const h3 = run(base(S('הבעה עברית', 3, 60)), 'jewish'); assert.equal(h3.avg, '111.90'); assert.equal(h3.units, 21); assert.equal(h3.red, 'הבעה עברית');
  const h4 = run(base(S('הבעה עברית', 4, 60)), 'jewish'); assert.equal(h4.avg, '109.13'); assert.equal(h4.units, 23); assert.equal(h4.red, null);
  const h5 = run(base(S('הבעה עברית', 5, 60)), 'jewish'); assert.equal(h5.avg, '109.58'); assert.equal(h5.units, 24); assert.equal(h5.red, null);
});

test('5-unit bonus groups', () => {
  for (const n of ['היסטוריה', 'ספרות', 'תנ"ך', 'ערבית', 'מורשת דת ואסלאם']) assert.equal(bonusFor(n, 5, 80), 25, n);
  for (const n of ['אזרחות', 'הבעה עברית', 'מדעי המחשב', 'פסיכולוגיה', 'עברית', 'מקצוע לא מוכר']) assert.equal(bonusFor(n, 5, 80), 20, n);
  assert.equal(bonusFor('מתמטיקה', 5, 80), 35); assert.equal(bonusFor('מתמטיקה', 10, 95), 0); assert.equal(bonusFor('פיזיקה', 3, 100), 0);
});

test('10-unit subjects: one kept only to reach 20 units', () => {
  const r = run([S('מתמטיקה', 5, 80), S('אנגלית', 5, 80), S('הבעה עברית', 2, 80), S('היסטוריה', 2, 80), S('אזרחות', 2, 80), S('מדעי המחשב', 10, 95), S('פיזיקה', 10, 95)], 'jewish');
  assert.equal(r.avg, '97.31'); assert.equal(r.units, 26);
  assert.equal(r.used, 'מתמטיקה|אנגלית|הבעה עברית|היסטוריה|אזרחות|מדעי המחשב');
});

test('Arabic labels map to the canonical subject', () => {
  assert.equal(canonical('الرياضيات'), 'מתמטיקה'); assert.equal(canonical('التوراة'), 'תנ"ך'); assert.equal(canonical('תנ״ך'), 'תנ"ך'); assert.equal(canonical(' כימיה '), 'כימיה');
  const r = calculate([S('الرياضيات', 5, 80), S('الإنجليزية', 5, 80), S('العربية', 5, 80), S('العبرية', 3, 80), S('التاريخ', 2, 80), S('المدنيات', 2, 80)], 'arab');
  assert.equal(r.complete, true); assert.deepEqual(r.missingMandatory, []);
});

test('24 generated cases match the old backend (recorded 29 Dec 2026)', () => {
  // fixed-seed generator; `rec` holds average,units,reduced id,used ids as the old server returned them
  const N=['מתמטיקה','אנגלית','הבעה עברית','עברית','ערבית','היסטוריה','אזרחות','ספרות','תנ"ך','פיזיקה','כימיה','מדעי המחשב','פסיכולוגיה'];
  const U=[1,2,3,4,5,10]; let seed=20261229; const rnd=(n)=>{seed=(seed*1103515245+12345)%2147483648; return Math.floor(seed/65536)%n;};
  const cases=[]; for(let c=0;c<24;c++){const sector=c%2?'arab':'jewish'; const must=sector==='arab'?[0,1,4,3,5,6]:[0,1,2,5,6]; const set=new Set(must); const extra=rnd(5); for(let i=0;i<extra;i++) set.add(rnd(13)); cases.push({sector,rows:[...set].map(i=>[i,U[rnd(i===2||i===3?5:6)],45+rnd(56)])});}
  const rec="68.39,28,,0.1.2.3.5.6.12 ; 90.69,29,,0.1.3.4.5.6 ; 79.48,29,,0.1.2.5.6.11 ; 79.53,32,,0.1.3.4.5.6 ; 77.32,19,,0.1.2.5.6.8.10 ; 68.20,40,,0.1.3.4.5.6.11 ; 94.45,29,,0.1.2.4.5.6.8 ; 70.00,32,,0.1.3.4.5.6.8 ; 58.17,29,,0.1.2.5.6.8 ; 74.72,39,,0.1.3.4.5.6 ; 90.83,18,,0.1.2.5.6 ; 74.75,20,3,0.1.3.4.5.6.10 ; 71.63,27,,0.1.2.5.6.8 ; 75.19,37,,0.1.3.4.5.6.7.9.11 ; 88.00,31,,0.1.2.3.5.6.8 ; 68.36,28,,0.1.3.4.5.6.10 ; 88.49,35,,0.1.2.4.5.6.11 ; 76.66,29,,0.1.2.3.4.5.6.8 ; 67.38,13,,0.1.2.5.6.10.11 ; 84.00,28,3,0.1.3.4.5.6 ; 75.94,16,,0.1.2.5.6.7 ; 81.61,23,,0.1.3.4.5.6.8 ; 59.94,18,,0.1.2.5.6.9 ; 91.48,29,,0.1.3.4.5.6".split(' ; ');
  cases.forEach((c, k) => {
    const r = calculate(c.rows.map(([i, units, grade]) => ({ id: String(i), name: N[i], units, grade })), c.sector);
    const used = r.subjects.filter((s) => s.status !== 'dropped').map((s) => Number(s.id)).sort((a, b) => a - b).join('.');
    assert.equal([r.average.toFixed(2), r.totalUnits, r.reducedId ?? '', used].join(','), rec[k], `case ${k}`);
  });
});

test('on a tie the set with more units is kept (recorded: 105.00 / 40)', () => {
  const r = run(['מתמטיקה', 'אנגלית', 'ערבית', 'עברית', 'היסטוריה', 'אזרחות', 'מורשת דת ואסלאם', 'הבעה עברית', 'תנ"ך', 'מדעי הטכנולוגיה', 'ביוטכנולוגיה'].map((n) => S(n, 5, 80)), 'arab');
  assert.equal(r.avg, '105.00'); assert.equal(r.units, 40);
});

test('a failing mandatory grade is never reported as complete; out-of-range grades are ignored', () => {
  const rows = (g) => [S('מתמטיקה', 5, 80), S('אנגלית', 5, 80), S('הבעה עברית', 2, g), S('היסטוריה', 2, 80), S('אזרחות', 2, 80), S('פיזיקה', 5, 80)];
  assert.equal(calculate(rows(55)).complete, true);
  const bad = calculate(rows(54)); assert.equal(bad.complete, false); assert.deepEqual(bad.failedMandatory, ['הבעה עברית']);
  assert.equal(calculate([S('מתמטיקה', 5, 150), S('אנגלית', 5, -5)]).subjects.length, 0);
});
