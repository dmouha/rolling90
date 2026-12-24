import { date as nice, days, personName, tr } from './i18n.ts';
import { alertsFor, span, toIso } from './core.ts';
import type { Trip } from './core.ts';

type Who = { id: string; name: string; trips: Trip[] };
export const reminders = (people: Who[], today: number) => people.flatMap(p => alertsFor(p.trips.map(t => span(t, today)), today).map(a => ({ ...a, id: p.id, who: people.length > 1 ? personName(p.name) + ': ' : '' }))).sort((x, y) => x.on - y.on);
/** Changes whenever the calendar entries would: tells the person to add them again. */
export const fingerprint = (people: Who[], today: number) => reminders(people, today).map(a => `${a.id}:${a.last}:${a.left}`).join();

const esc = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\r\n?|\n/g, '\\n');
const date = (d: number) => toIso(d).replace(/-/g, '');
export function icsFile(people: Who[], today: number, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  const events = reminders(people, today).flatMap(a => {
    const title = esc(a.who + (a.left ? tr('ics.leaveIn', { days: days(a.left) }) : tr('ics.last')));
    return ['BEGIN:VEVENT', `UID:${a.id}-${a.on}-${a.left}@rolling90`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${date(a.on)}`, `DTEND;VALUE=DATE:${date(a.on + 1)}`, `SUMMARY:${title}`, `DESCRIPTION:${esc(tr('ics.body', { date: nice(a.last) }))}`, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT'];
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rolling 90//EN', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR', ''].join('\r\n');
}
