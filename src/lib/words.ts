import { countryName, date, days, monthYear, tr } from './i18n';

export const backLine = (g: { n: number; from: number; to: number; trip: { a: number; c: string } }) =>
  tr(g.n === 1 ? 'back.one' : 'back.many', { days: days(g.n), from: date(g.from), to: date(g.to), country: countryName(g.trip.c), month: monthYear(g.trip.a) });
