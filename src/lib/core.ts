// The 90/180 rule. Dates are whole day numbers (days since 1970-01-01), so time zones cannot shift them.
// On every day of a stay, count the days present in the 180 days ending that day. The total may not pass 90.
// Arrival and departure days both count. Overlapping trips count each day once.
export const LIMIT = 90, WINDOW = 180;
export type Trip = { id: string; c: string; a: string; b: string | null; title?: string }; // b === null: still there
export type Range = { a: number; b: number };
export type Span = Range & { id: string; c: string; title?: string; open: boolean };
export type Alert = { on: number; last: number; left: number; c: string };

export const toIso = (d: number) => (Number.isFinite(d) ? new Date(d * 864e5).toISOString().slice(0, 10) : '');
export function toDay(iso: string | null | undefined): number {
  if (!iso || !/^\d{4}-\d\d-\d\d$/.test(iso)) return NaN;
  const d = Date.parse(iso + 'T00:00:00Z') / 864e5;
  return toIso(d) === iso ? d : NaN;
}
export const localToday = (n = new Date()) => Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5;
const MON = 'Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec'.split(',');
export const nice = (d: number) => { const x = new Date(d * 864e5); return `${x.getUTCDate()} ${MON[x.getUTCMonth()]} ${x.getUTCFullYear()}` };
export const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

export const span = (t: Trip, today: number): Span => { const a = toDay(t.a); return { id: t.id, c: t.c, title: t.title, open: t.b === null, a, b: t.b === null ? Math.max(a, today) : toDay(t.b) } };
export const daySet = (spans: Range[]) => { const s = new Set<number>(); for (const t of spans) for (let d = t.a; d <= t.b; d++) s.add(d); return s };
export const usedOn = (s: Set<number>, d: number) => { let n = 0; for (let x = d - WINDOW + 1; x <= d; x++) if (s.has(x)) n++; return n };
/** Longest unbroken legal stay starting on day a, given the other days in s, booked later ones included. */
export function maxStay(s: Set<number>, a: number) {
  const z = new Set(s), later = [...s].filter(d => d > a && !(usedOn(s, d) > LIMIT));
  let n = 0;
  while (n < LIMIT) { z.add(a + n); if (usedOn(z, a + n) > LIMIT || later.some(d => d > a + n && d < a + n + WINDOW && usedOn(z, d) > LIMIT)) break; n++ }
  return n;
}
export function badDays(s: Set<number>, t: Range) { const r: number[] = []; for (let d = t.a; d <= t.b; d++) if (usedOn(s, d) > LIMIT) r.push(d); return r }

export function checkTrip<T extends Range>(spans: T[], t: Range) {
  const before = daySet(spans);
  const breaksLater = (z: Set<number>) => spans.find(x => x.b > t.a && badDays(z, x).length > badDays(before, x).length);
  const s = daySet([...spans, t]), bad = badDays(s, t);
  let next: number | null = null;
  if (bad.length && t.b - t.a < LIMIT)
    for (let k = 1; k <= 400 && next === null; k++) {
      const m = { a: t.a + k, b: t.b + k }, z = daySet([...spans, m]);
      if (!badDays(z, m).length && !breaksLater(z)) next = m.a;
    }
  return { bad, later: bad.length ? null : breaksLater(s) ?? null, next, len: t.b - t.a + 1, left: LIMIT - usedOn(s, t.b) };
}
export const lastLegalDay = <T extends Range>(spans: T[], t: T) => t.a + maxStay(daySet(spans.filter(x => x !== t)), t.a) - 1;

/** Warnings 14, 7 and 1 day before the last legal day, and on that day. */
export function alertsFor(spans: Span[], today: number): Alert[] {
  const out: Alert[] = [];
  for (const t of spans) {
    if (!t.open && t.b < today) continue;
    const last = lastLegalDay(spans, t);
    for (const k of [14, 7, 1, 0]) { const on = last - k; if (on >= Math.max(today, t.a) && (t.open || on <= t.b)) out.push({ on, last, left: k, c: t.c }) }
  }
  return out.sort((x, y) => x.on - y.on);
}
export const withTrips = <P extends { id: string; trips: unknown[] }>(people: P[], id: string, trips: P['trips']) => people.map(p => p.id === id ? { ...p, trips } : p);
/** Days already spent that will stop counting, per trip: day d is free again on d + 180. */
export function comingBack<T extends Range>(spans: T[], today: number) {
  const seen = new Set<number>(), out: { trip: T; n: number; from: number; to: number }[] = [];
  for (const trip of [...spans].sort((x, y) => x.a - y.a)) {
    const mine: number[] = [];
    for (let d = Math.max(trip.a, today - WINDOW + 1); d <= Math.min(trip.b, today); d++) if (!seen.has(d)) { seen.add(d); mine.push(d) }
    if (mine.length) out.push({ trip, n: mine.length, from: mine[0] + WINDOW, to: mine[mine.length - 1] + WINDOW });
  }
  return out.sort((x, y) => x.from - y.from);
}
export function tripError(t: { a: string; b: string | null }, others: { b: string | null }[], today: number) {
  const a = toDay(t.a);
  if (Number.isNaN(a)) return 'Choose the arrival date.';
  if (t.b === null) {
    if (a > today) return 'The arrival date is in the future, so you cannot be there yet.';
    if (others.some(o => o.b === null)) return 'Another trip is already marked “still there”. Give it a leaving date first.';
    return today - a >= 1100 ? 'That arrival date is too long ago.' : '';
  }
  const b = toDay(t.b);
  if (Number.isNaN(b)) return 'Choose the leaving date.';
  if (b < a) return 'The leaving date is before the arrival date.';
  return b - a >= 1100 ? 'That trip is too long. Check the dates.' : '';
}
export const COUNTRIES = 'Austria,Belgium,Bulgaria,Croatia,Czechia,Denmark,Estonia,Finland,France,Germany,Greece,Hungary,Iceland,Italy,Latvia,Liechtenstein,Lithuania,Luxembourg,Malta,Netherlands,Norway,Poland,Portugal,Romania,Slovakia,Slovenia,Spain,Sweden,Switzerland'.split(',');
