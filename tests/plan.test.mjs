import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanAnswers, missingAnswers, recommend, GOALS } from '../src/lib/plan.js';
import { parseSelection, toggle } from '../src/lib/compare.js';

const rec = (a) => { const r = recommend(cleanAnswers(a)); return r && [r.main, r.alt, r.why.slice(1).join('+')].join(' | '); };

test('each situation gets the program its own page describes', () => {
  assert.equal(rec({ goal: 'ba', bagrut: 'full' }), 'ba-multidisciplinary | ba-teaching | bagrutFull');
  assert.equal(rec({ goal: 'ba', bagrut: 'partial', age: 2 }), 'ba-multidisciplinary | certificate-advanced | bagrutPartial+prep30');
  assert.equal(rec({ goal: 'ba', bagrut: 'full', service: true }), 'security-forces | ba-multidisciplinary | ');
  assert.equal(rec({ goal: 'teaching', degree: true }), 'teaching-conversion | certificate-advanced | ');
  assert.equal(rec({ goal: 'teaching', degree: false, bagrut: 'full' }), 'ba-teaching | bed-education | bagrutFull');
  assert.equal(rec({ goal: 'certificate', bagrut: 'full', service: true }), 'certificate-advanced | ba-multidisciplinary | service');
});

test('every complete combination yields two different programs; a degree holder is never told about a missing bagrut', () => {
  for (const goal of GOALS) for (const degree of [true, false]) for (const bagrut of ['full', 'partial']) for (const service of [true, false, undefined]) for (const age of [0, 1, 2, undefined]) {
    const r = recommend(cleanAnswers({ goal, degree, bagrut, service, age }));
    assert.ok(r); assert.notEqual(r.main, r.alt);
    if (degree) assert.ok(!r.why.some((w) => w.startsWith('bagrut') || w === 'prep30'));
    if (!degree) assert.ok(r.main !== 'teaching-conversion' && r.alt !== 'teaching-conversion');
  }
});

test('asks only for what is missing; the site quiz leaves the degree question open for teaching', () => {
  assert.deepEqual(missingAnswers(cleanAnswers({})), ['goal', 'bagrut']);
  assert.deepEqual(missingAnswers(cleanAnswers({ goal: 'teaching', bagrut: 'full' })), ['degree']);
  assert.deepEqual(missingAnswers(cleanAnswers({ goal: 'ba', degree: true })), []);
  assert.equal(recommend(cleanAnswers({ goal: 'ba' })), null);
});

test('damaged storage is ignored', () => {
  for (const raw of [null, 'x', 5, [], { goal: 'hack', degree: 'yes', bagrut: 1, age: 9 }]) assert.deepEqual(cleanAnswers(raw), { name: '', goal: undefined, degree: undefined, bagrut: undefined, service: undefined, age: undefined });
  assert.equal(cleanAnswers({ name: ' א\nב ' + 'x'.repeat(99) }).name.length, 60);
});

test('comparison keeps two or three known programs', () => {
  const known = ['a', 'b', 'c', 'd'];
  assert.deepEqual(parseSelection('c,zzz,c', known, ['a', 'b']), ['c', 'a']);
  assert.deepEqual(parseSelection(null, known, ['a', 'b']), ['a', 'b']);
  assert.deepEqual(parseSelection('d,c,b,a', known, ['a', 'b']), ['d', 'c', 'b']);
  const two = ['a', 'b'], three = ['a', 'b', 'c'];
  assert.equal(toggle(two, 'a'), two); assert.equal(toggle(three, 'd'), three);
  assert.deepEqual(toggle(three, 'a'), ['b', 'c']); assert.deepEqual(toggle(two, 'c'), three);
});
