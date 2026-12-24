import { countryName, date as nice, personName, tr } from './i18n.ts';
import { daySet, span, usedOn, WINDOW } from './core.ts';
import type { Trip } from './core.ts';

export const ROWS = 24;
/** What the travel record says, split into pages. */
export function pdfModel(p: { name: string; trips: Trip[] }, today: number) {
  const spans = p.trips.map(t => ({ ...span(t, today), title: t.title ?? '' })).sort((x, y) => x.a - y.a);
  const rows = spans.map(t => ({ c: t.c, cells: [countryName(t.c), t.title, nice(t.a), t.open ? tr('stillThere') : nice(t.b), String(t.b - t.a + 1)] }));
  return {
    head: [tr('pdf.title'), personName(p.name), tr('pdf.prepared', { date: nice(today) }), tr('pdf.count', { used: usedOn(daySet(spans), today) }), tr('pdf.period', { from: nice(today - WINDOW + 1), to: nice(today) })],
    columns: [tr('trip.country'), tr('trip.titleLabel'), tr('arrived'), tr('left'), tr('pdf.days')], empty: tr('pdf.none'),
    note: tr('record.note'),
    pages: Array.from({ length: Math.max(1, Math.ceil(rows.length / ROWS)) }, (_, i) => rows.slice(i * ROWS, (i + 1) * ROWS)),
  };
}
