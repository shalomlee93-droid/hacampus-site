import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateLead, normalizePhone, buildCrmPayload } from '../src/index.js';

test('valid lead passes and maps to the CRM shape', () => {
  const body = { full_name: ' דנה כהן ', phone: '050-939-3274', email: 'Dana@Example.com', program: 'תואר ראשון רב־תחומי', branch: 'karmiel', lang: 'he', page: '/courses/ba-teaching/', started_at: Date.now() - 10000 };
  const v = validateLead(body);
  assert.equal(v.error, undefined);
  const p = buildCrmPayload(body, v);
  assert.deepEqual([p.full_name, p.phone, p.email, p.source, p.program, p.branch], ['דנה כהן', '0509393274', 'dana@example.com', 'website_form', 'תואר ראשון רב־תחומי', 'karmiel']);
  assert.match(p.notes, /עמוד: \/courses\/ba-teaching\//);
});
test('rejects short names and bad phones with a field', () => {
  assert.equal(validateLead({ full_name: 'א', phone: '0501234567' }).field, 'full_name');
  assert.equal(validateLead({ full_name: 'ישראל', phone: '12' }).field, 'phone');
  assert.equal(validateLead({ full_name: 'ישראל', phone: '0501234567', email: 'nope' }).field, 'email');
});
test('honeypot and too-fast submissions are flagged as spam', () => {
  assert.equal(validateLead({ full_name: 'ישראל', phone: '0501234567', website: 'x' }).error, 'spam');
  assert.equal(validateLead({ full_name: 'ישראל', phone: '0501234567', started_at: Date.now() }).error, 'spam');
});
test('international numbers become local', () => {
  assert.equal(normalizePhone('+972 50-939-3274'), '0509393274');
  assert.equal(normalizePhone('050 9393274'), '0509393274');
});
test('unknown branch is dropped, not sent', () => {
  const body = { full_name: 'ישראל', phone: '0501234567', branch: 'tel_aviv' };
  assert.equal(buildCrmPayload(body, validateLead(body)).branch, undefined);
});
