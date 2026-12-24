import test from 'node:test'; import assert from 'node:assert/strict';
import { toDay as D } from '../src/lib/core.ts';
import { fingerprint, icsFile } from '../src/lib/ics.ts';
const today = D('2026-06-10'), me = b => [{ id: 'p', name: 'Me', trips: [{ id: '1', c: 'Spain', a: '2026-04-01', b }] }];
test('calendar file has reminders 14, 7, 1 days before the limit and on the last day', () => {
  const s = icsFile(me(null), today, new Date('2026-06-10T08:00:00Z'));
  assert.deepEqual([...s.matchAll(/DTSTART;VALUE=DATE:(\d+)/g)].map(m => m[1]), ['20260615', '20260622', '20260628', '20260629']);
  assert.equal(s.split('BEGIN:VALARM').length - 1, 4); assert.ok(s.includes('DTSTAMP:20260610T080000Z\r\n'));
});
test('the fingerprint changes when the reminders would', () => { assert.notEqual(fingerprint(me(null), today), fingerprint(me('2026-06-12'), today)); assert.equal(fingerprint([], today), '') });
