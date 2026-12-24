import test from 'node:test'; import assert from 'node:assert/strict';
import { LANGS, PLURALS, TEXT } from '../src/lib/strings.ts';
import { countryName, date, days, pickLanguage, setLanguage, weekdays } from '../src/lib/i18n.ts';
import { COUNTRIES, toDay } from '../src/lib/core.ts';
import { pdfModel } from '../src/lib/pdf.ts';
import { icsFile } from '../src/lib/ics.ts';
import { readFileSync, readdirSync } from 'node:fs';

const vars = s => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join();
test('every sentence exists in all 7 languages with the same variables', () => {
  for (const [key, row] of Object.entries(TEXT)) { assert.equal(row.length, LANGS.length, key); for (const s of row) { assert.ok(s.trim(), key); assert.equal(vars(s), vars(row[0]), `${key}: ${s}`) } }
});
test('plurals cover what each language needs', () => {
  for (const lang of LANGS) { setLanguage(lang); for (const n of [0, 1, 2, 3, 5, 11, 21, 22, 101, 111]) { const s = days(n); assert.ok(!s.includes('{{') && s !== 'days', `${lang} ${n}: ${s}`) } }
  setLanguage('ru'); assert.deepEqual([1, 2, 5, 21].map(days), ['1 день', '2 дня', '5 дней', '21 день']);
  setLanguage('ar'); assert.deepEqual([1, 2, 3].map(days), ['يوم واحد', 'يومان', '3 أيام']);
  for (const key of Object.keys(PLURALS)) assert.equal(PLURALS[key].ar.length, 6);
  setLanguage('en');
});
test('dates, weekdays and countries follow the language', () => {
  const seen = new Set();
  for (const lang of LANGS) { setLanguage(lang); seen.add(date(toDay('2026-03-05')) + countryName('Germany')); assert.equal(weekdays().length, 7); for (const c of COUNTRIES) assert.ok(countryName(c)) }
  assert.equal(seen.size, LANGS.length); setLanguage('en');
  assert.deepEqual(['pt-PT', 'uk-UA', 'de-DE', 'AR'].map(pickLanguage), ['pt-BR', 'uk', 'en', 'ar']);
});
test('the PDF and the calendar file are translated', () => {
  const me = { id: 'p', name: 'Me', trips: [{ id: '1', c: 'Spain', a: '2026-10-01', b: null }] }, today = toDay('2026-12-24');
  for (const lang of LANGS.slice(1)) { setLanguage(lang); const m = pdfModel(me, today), words = [...m.head, ...m.columns, m.note].join(' '); assert.ok(!/Schengen travel record|days used|not an official|Arrived/.test(words), lang + words); assert.ok(!/until you must leave|Leave by/.test(icsFile([me], today)), lang) }
  setLanguage('en');
});
test('every key used in the code exists', () => {
  const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(`${d}/${f.name}`) : [`${d}/${f.name}`]);
  for (const f of walk('src').filter(f => !f.endsWith('strings.ts'))) for (const [, k] of readFileSync(f, 'utf8').matchAll(/\btr\('([^']+)'/g)) assert.ok(TEXT[k] || PLURALS[k], `${f}: ${k}`);
});
test('every message from the calculation and the backup reader is translated', () => {
  const english = new Set(Object.values(TEXT).map(r => r[0])), found = [...readFileSync('src/lib/core.ts', 'utf8').matchAll(/return '([A-Z][^']+\.)'/g), ...readFileSync('src/lib/state.ts', 'utf8').matchAll(/new Error\('([^']+\.)'\)/g)].map(m => m[1]);
  assert.ok(found.length >= 10); for (const s of found) assert.ok(english.has(s), s);
});
