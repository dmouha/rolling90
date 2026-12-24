import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { comingBack, daySet, lastLegalDay, LIMIT, maxStay, usedOn } from '../../lib/core';
import { saveBackup } from '../../lib/backup';
import { isInstalled, isIos } from '../../lib/device';
import { backedUp, later, needsBackup } from '../../lib/state';
import { useStore } from '../../lib/store';
import { countryName, date as nice, days, longDay, personName, tr } from '../../lib/i18n';
import { backLine } from '../../lib/words';
import { Dial, Guilloche } from '../../ui/Dial';
import { Button, Card, column, Flag, T, useTheme } from '../../ui/kit';

export default function Today() {
  const c = useTheme(), inset = useSafeAreaInsets(), { state, spans, today, update } = useStore();
  const set = daySet(spans), used = usedOn(set, today), left = LIMIT - used, here = spans.find(t => t.a <= today && (t.open || t.b >= today));
  const last = here ? lastLegalDay(spans, here) : today + maxStay(set, today) - 1;
  const next = spans.filter(t => t.a > today).sort((x, y) => x.a - y.a)[0];
  const stay = maxStay(set, today), back = comingBack(spans, today), [more, setMore] = useState(false);
  const line = here
    ? last >= today ? tr('today.until', { date: nice(last) }) : used > LIMIT ? tr('today.over') : tr('today.breaksStay')
    : last >= today ? tr('today.longest', { days: days(stay), date: nice(last) }) : used < LIMIT ? tr('today.breaksEntry') : tr('today.noEntry');
  return <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ paddingBottom: 28 }}>
    <Guilloche />
    <View style={[column, { paddingTop: inset.top + 18, paddingHorizontal: 20, gap: 18 }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}><T kind="bold" style={{ fontSize: 20 }}>Rolling 90</T><T kind="small" color={c.ink}>{longDay(today)}</T></View>
      {state.people.length > 1 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{state.people.map((p, i) => <Pressable key={p.id} accessibilityRole="button" accessibilityState={{ selected: i === state.cur }} onPress={() => update(s => ({ ...s, cur: i }))} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22, backgroundColor: i === state.cur ? c.primary : c.tint }}><T kind="bold" color={i === state.cur ? c.onPrimary : c.ink}>{personName(p.name)}</T></Pressable>)}</View>}
      <Dial left={left} label={tr(left < 0 ? 'daysOver' : 'daysLeft', { count: Math.abs(left) })} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        {here && <Flag country={here.c} width={44} />}
        <View style={{ flex: 1 }}>{here && <T kind="h2">{tr('today.in', { country: countryName(here.c) })}</T>}<T kind={here ? 'body' : 'bold'}>{line}</T></View>
      </View>
      {!!back.length && <Card>
        <T kind="h2">{tr('back.title')}</T>
        {back.slice(0, more ? back.length : 2).map(g => <View key={g.trip.id} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}><Flag country={g.trip.c} width={28} /><T style={{ flex: 1 }}>{backLine(g)}</T></View>)}
        {back.length > 2 && <Button quiet label={tr(more ? 'back.fewer' : 'back.all')} onPress={() => setMore(!more)} />}
        {!!here && <T kind="small">{tr('back.assume')}</T>}
      </Card>}
      {needsBackup(state, today) && <Card><T kind="bold">{tr(state.backupAt ? 'bk.againTitle' : 'bk.firstTitle')}</T><T kind="small">{tr('bk.shortPlain')}</T>
        <Button quiet label={tr('bk.save')} onPress={() => { saveBackup(state, today); update(s => backedUp(s, today)) }} />
        <Button quiet label={tr('later')} style={{ borderColor: 'transparent' }} onPress={() => update(s => later(s, today))} /></Card>}
      {!!spans.length && isIos() && !isInstalled() && <Button quiet label={tr('today.move')} onPress={() => router.push('/install')} />}
      {next && <Pressable accessibilityRole="button" accessibilityHint={tr('trip.hint')} onPress={() => router.push({ pathname: '/trip', params: { id: next.id } })} style={{ borderWidth: 4, borderStyle: 'double' as 'solid', borderColor: c.stamp, borderRadius: 10, padding: 14, gap: 8, transform: [{ rotate: '-1.4deg' }] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Flag country={next.c} /><T kind="h2" color={c.stamp} style={{ flex: 1 }}>{countryName(next.c)}</T><T kind="bold" color={c.stamp}>{tr('next.in', { days: days(next.a - today) })}</T></View>
        <T kind="small" color={c.stamp}>{tr('range', { from: nice(next.a), to: nice(next.b) })} · {days(next.b - next.a + 1)}</T>
      </Pressable>}
      {!spans.length && <T>{tr('today.empty')}</T>}
      <Button label={tr('add.trip')} onPress={() => router.push('/trip')} />
      {!!spans.length && <Button quiet label={tr('today.showPassport')} onPress={() => router.push('/passport')} />}
    </View>
  </ScrollView>;
}
