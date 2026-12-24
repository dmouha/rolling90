import { LANGS } from './strings.ts';
import type { Lang } from './strings.ts';
import { COUNTRIES, localToday, toDay, toIso, tripError } from './core.ts';
import type { Trip } from './core.ts';

export type Person = { id: string; name: string; trips: Trip[] };
export type State = { v: 1; cur: number; people: Person[]; seen?: boolean; ics?: string; backupAt?: string; since?: string; changes?: number; asked?: boolean; noInstall?: boolean; lang?: Lang };
// ics: reminders last added to a calendar. backupAt: last backup file. since, changes: what the next backup reminder counts from.
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const fresh = (): State => ({ v: 1, cur: 0, people: [{ id: newId(), name: 'Me', trips: [] }] });
export const tripCount = (s: any): number => (Array.isArray(s?.people) ? s.people : []).reduce((n: number, p: any) => n + (Array.isArray(p?.trips) ? p.trips.length : 0), 0);

const okTrip = (t: any) => t && COUNTRIES.includes(t.c) && !Number.isNaN(toDay(t.a)) && (t.b === null || toDay(t.b) >= toDay(t.a));
// Ids end up in the calendar file and in links: nothing but letters and digits.
const safeId = (x: unknown) => (typeof x === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(x) ? x : newId());
const date = (x: unknown) => (typeof x === 'string' && !Number.isNaN(toDay(x)) ? x : undefined);

/** What is on the device. Nothing saved: a new start. Anything unreadable throws, so it is never overwritten. */
export function readStored(raw: string | null): State {
  if (raw === null) return fresh();
  const o = JSON.parse(raw);
  if (o?.v !== 1 || !Array.isArray(o.people) || !o.people.some((p: any) => p && Array.isArray(p.trips))) throw new Error('Unreadable data');
  return clean(o);
}
/** Counts the changes to people and trips since the last backup. */
export const changed = (before: State, after: State, today: number): State =>
  JSON.stringify(before.people) === JSON.stringify(after.people) ? after : { ...after, changes: (after.changes ?? 0) + 1, since: after.since ?? toIso(today) };
export const needsBackup = (s: State, today: number) => tripCount(s) > 0 && ((!s.backupAt && !s.asked) || (s.changes ?? 0) >= 5 || today - toDay(s.since) >= 30);
export const backedUp = (s: State, today: number): State => ({ ...s, backupAt: toIso(today), since: toIso(today), changes: 0, asked: true });
export const later = (s: State, today: number): State => ({ ...s, since: toIso(today), changes: 0, asked: true });
/** Reads data saved by any version. Every field is listed here: a field not listed is lost on the next save. */
export function clean(o: any): State {
  const people: Person[] = (Array.isArray(o?.people) ? o.people : []).filter((p: any) => p && Array.isArray(p.trips)).map((p: any) => ({ id: safeId(p.id), name: String(p.name || 'Me').slice(0, 40),
    trips: p.trips.filter(okTrip).map((t: any) => ({ id: safeId(t.id), c: t.c, a: t.a, b: t.b, ...(t.title ? { title: String(t.title).slice(0, 60) } : {}) })) }));
  if (!people.length) return fresh();
  return { v: 1, cur: Math.min(Math.max(0, Number(o.cur) || 0), people.length - 1), people, seen: !!o.seen, ics: typeof o.ics === 'string' ? o.ics : undefined, backupAt: date(o.backupAt), since: date(o.since), changes: Number(o.changes) || 0, asked: !!o.asked, noInstall: !!o.noInstall, lang: LANGS.includes(o.lang) ? o.lang : undefined };
}

export const backupFile = (s: State, now = new Date()) => JSON.stringify({ app: 'rolling90', v: 1, savedAt: now.toISOString(), people: s.people }, null, 1);
/** Throws with a message for the person. Refuses a file from which any trip would be lost. */
export function readBackup(text: string) {
  let o: any;
  try { o = JSON.parse(text) } catch { throw new Error('This file cannot be read.') }
  if (o?.app !== 'rolling90' || !Array.isArray(o.people) || !o.people.length) throw new Error('This is not a Rolling 90 backup.');
  if (o.v !== 1) throw new Error('This backup comes from a newer version. Update the app first.');
  const state = clean(o);
  if (tripCount(state) !== tripCount(o) || state.people.length !== o.people.length) throw new Error('This backup has trips that cannot be read. Nothing was changed.');
  // Same limits as the trip screen: endless date ranges would freeze the app on every start.
  if (state.people.some(p => p.trips.some(t => tripError(t, [], localToday())))) throw new Error('This backup has impossible dates. Nothing was changed.');
  return { state: { ...state, seen: true }, savedAt: String(o.savedAt).slice(0, 10) };
}
