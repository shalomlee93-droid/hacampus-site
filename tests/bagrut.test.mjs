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
