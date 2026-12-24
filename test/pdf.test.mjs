import test from 'node:test'; import assert from 'node:assert/strict';
import { toDay as D } from '../src/lib/core.ts';
import { pdfModel, ROWS } from '../src/lib/pdf.ts';
import { pdfFromJpegs } from '../src/lib/pdfFile.ts';
const trips = n => Array.from({ length: n }, (_, i) => ({ id: String(i), c: 'Spain', a: '2026-09-01', b: '2026-09-02', title: 'T' + i }));
test('0, 3 and 60 trips give 1, 1 and 3 pages with every trip', () => {
  for (const [n, pages] of [[0, 1], [3, 1], [60, Math.ceil(60 / ROWS)]]) { const m = pdfModel({ name: 'Me', trips: trips(n) }, D('2026-12-24')); assert.equal(m.pages.length, pages); assert.equal(m.pages.flat().length, n); assert.ok(m.head.includes(n ? '2 of 90 days used' : '0 of 90 days used')); assert.match(m.note, /not an official document/) }
});
test('the PDF table of offsets points at each object', () => {
  const s = Buffer.from(pdfFromJpegs([new Uint8Array([1, 2]), new Uint8Array([3])], 10, 10)).toString('latin1');
  const start = Number(s.match(/startxref\n(\d+)/)[1]); assert.ok(s.startsWith('xref', start));
  [...s.slice(start).matchAll(/^(\d{10}) 00000 n/gm)].forEach((m, i) => assert.ok(s.startsWith(`${i + 1} 0 obj`, Number(m[1]))));
  assert.equal(s.match(/\/Type \/Page /g).length, 2);
});
