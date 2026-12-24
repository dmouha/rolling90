import { countryName, date as nice, days, message, tr } from '../../lib/i18n';
import { router } from 'expo-router';
import { useState } from 'react';
import { checkTrip, daySet, maxStay, toDay, toIso, tripError } from '../../lib/core';
import { newId, useStore } from '../../lib/store';
import { CountryPicker } from '../../ui/CountryPicker';
import { DateField } from '../../ui/DateField';
import { Button, Card, Screen, T, useTheme } from '../../ui/kit';
import { View } from 'react-native';
export default function Plan() {
  const c = useTheme(), { spans, today, setTrips } = useStore();
  const [country, setCountry] = useState('Spain'), [a, setA] = useState(() => toIso(today + 30)), [b, setB] = useState(() => toIso(today + 43));
  const moveA = (v: string) => { const len = toDay(b) - toDay(a); setA(v); if (toDay(v) > toDay(b) && len >= 0) setB(toIso(toDay(v) + len)) };
  const error = tripError({ a, b }, [], today), open = spans.find(t => t.open);
  let head = error && message(error), body = '', bad = !!error;
  if (!error) {
    const t = { a: toDay(a), b: toDay(b) }, r = checkTrip(spans, t);
    bad = !!(r.bad.length || r.later);
    if (r.bad.length) { head = tr('plan.no', { days: days(r.bad.length) }); body = (r.bad[0] === t.a ? tr('plan.noneLeft', { date: nice(t.a) }) : tr('plan.leaveBy', { date: nice(r.bad[0] - 1) })) + (r.next ? ' ' + tr('plan.earliest', { days: days(r.len), date: nice(r.next) }) : '') }
    else if (r.later) { head = tr('plan.breaks'); body = tr('plan.breaksText', { country: countryName(r.later.c), date: nice(r.later.a) }) }
    else { head = tr('plan.yes', { days: days(r.len) }); body = tr('plan.leftAfter', { days: days(r.left), date: nice(t.b) }) }
  }
  const stay = Number.isNaN(toDay(a)) ? 0 : maxStay(daySet(spans), toDay(a));
  return <Screen title={tr('plan.heading')}>
    <View><CountryPicker value={country} onChange={setCountry} /><DateField label={tr('arrive')} value={a} onChange={moveA} /><DateField label={tr('leave')} value={b} onChange={setB} /></View>
    {!!stay && <T>{tr('plan.longest', { date: nice(toDay(a)), days: days(stay), end: nice(toDay(a) + stay - 1) })}</T>}
    <Card><View accessibilityLiveRegion="polite" style={{ gap: 6 }}><T kind="h2" color={bad ? c.bad : c.primary}>{head}</T>{!!body && <T>{body}</T>}</View>
      {open && !error && <T kind="small">{tr('plan.open')}</T>}</Card>
    {!error && <Button quiet label={tr('plan.add')} onPress={() => { setTrips(t => [...t, { id: newId(), c: country, a, b }]); router.navigate('/trips') }} />}
  </Screen>;
}
