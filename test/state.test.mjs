import test from 'node:test'; import assert from 'node:assert/strict';
import { backedUp, backupFile, changed, clean, later, needsBackup, readBackup, readStored, tripCount } from '../src/lib/state.ts';
import { icsFile } from '../src/lib/ics.ts';
import { toDay } from '../src/lib/core.ts';

// Exact shapes written by earlier releases. Never edit these: add new ones.
const v1Native = '{"v":1,"cur":1,"alerts":true,"people":[{"id":"p1","name":"Me","trips":[{"id":"t1","c":"Spain","a":"2026-09-10","b":"2026-09-19"},{"id":"t2","c":"Italy","a":"2026-12-17","b":null}]},{"id":"p2","name":"Sam","trips":[{"id":"t3","c":"France","a":"2027-01-23","b":"2027-02-05"}]}]}';
const v1Web = '{"v":1,"cur":0,"seen":true,"ics":"p1:1:7","people":[{"id":"p1","name":"Me","trips":[{"id":"t1","c":"Spain","a":"2026-09-10","b":"2026-09-19"}]}]}';
test('an update keeps every person and every trip', () => {
  for (const raw of [v1Native, v1Web]) { const before = JSON.parse(raw), after = clean(before); assert.equal(tripCount(after), tripCount(before)); assert.deepEqual(after.people, before.people); assert.equal(after.cur, before.cur) }
});
test('saving again after an update changes nothing', () => { const s = clean(JSON.parse(v1Web)); assert.deepEqual(clean(JSON.parse(JSON.stringify(s))), s) });
test('backup then restore gives back everything, titles included', () => {
  const s = clean(JSON.parse(v1Native)); s.people[0].trips[0].title = 'Ayşe’nin düğünü — свадьба — عرس';
  const r = readBackup(backupFile(s, new Date('2026-12-24T10:00:00Z')));
  assert.deepEqual(r.state.people, s.people); assert.equal(r.savedAt, '2026-12-24');
});
test('a bad backup is refused', () => {
  for (const t of ['', '{}', '{"app":"rolling90","v":2,"people":[{}]}', '{"app":"rolling90","v":1,"people":[{"name":"Me","trips":[{"c":"Narnia","a":"2026-01-01","b":null}]}]}']) assert.throws(() => readBackup(t));
});
test('there is no limit on future trips: 500 are all kept', () => {
  const trips = Array.from({ length: 500 }, (_, i) => ({ id: 'f' + i, c: 'France', a: '2030-01-01', b: '2030-01-02' }));
  assert.equal(tripCount(clean({ v: 1, people: [{ id: 'p', name: 'Me', trips }] })), 500);
});
const file = (trip, id = 'p') => JSON.stringify({ app: 'rolling90', v: 1, people: [{ id, name: 'Me', trips: [{ id: 't', c: 'Spain', ...trip }] }] });
test('a backup cannot carry dates that would freeze the app', () => {
  for (const t of [{ a: '0001-01-01', b: '9999-12-31' }, { a: '0001-01-01', b: null }, { a: '2030-01-01', b: null }]) assert.throws(() => readBackup(file(t)), JSON.stringify(t));
  assert.equal(tripCount(readBackup(file({ a: '2026-01-01', b: '2026-02-01' })).state), 1);
});
test('ids and names cannot add lines to the calendar file', () => {
  const s = readBackup(file({ a: '2026-10-01', b: null }, 'x\r\nBEGIN:VEVENT')).state; s.people[0].name = 'a\rEND:VCALENDAR'; s.people.push({ id: 'q', name: 'b', trips: [] });
  assert.match(s.people[0].id, /^[A-Za-z0-9_-]+$/);
  const ics = icsFile(s.people, toDay('2026-12-24'));
  assert.ok(ics.includes('BEGIN:VEVENT')); assert.equal(ics.replace(/\r\n/g, '').includes('\r'), false); assert.equal(ics.split('\r\n').filter(l => l === 'END:VCALENDAR').length, 1);
});
test('saved data that cannot be read is an error, never an empty list', () => {
  assert.equal(readStored(null).people[0].trips.length, 0);
  assert.equal(tripCount(readStored(v1Native)), 3);
  for (const raw of ['{', '"x"', '{}', '{"v":1,"people":[]}', '{"v":2,"people":[{"trips":[]}]}', 'null']) assert.throws(() => readStored(raw), raw);
});
test('backup reminder: first trip, then after 5 changes or 30 days', () => {
  const today = toDay('2026-12-24'), s = readStored(v1Web);
  assert.equal(needsBackup({ ...s, people: [{ id: 'p', name: 'Me', trips: [] }] }, today), false);
  assert.equal(needsBackup(s, today), true); // never saved, never asked
  const done = backedUp(s, today);
  assert.equal(needsBackup(done, today), false);
  let t = done; for (let i = 0; i < 4; i++) t = changed(t, { ...t, people: [{ ...t.people[0], name: 'n' + i }] }, today);
  assert.equal(needsBackup(t, today), false);
  assert.equal(needsBackup(changed(t, { ...t, people: [{ ...t.people[0], name: 'last' }] }, today), today), true);
  assert.equal(changed(done, { ...done, cur: 0, seen: true }, today).changes, 0); // settings are not a change
  assert.equal(needsBackup(done, today + 29), false); assert.equal(needsBackup(done, today + 30), true);
  assert.equal(needsBackup(later(s, today), today + 1), false);
  assert.deepEqual(clean(JSON.parse(JSON.stringify(done))), done);
});
