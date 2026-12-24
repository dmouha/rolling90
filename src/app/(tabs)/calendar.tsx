import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { daySet, LIMIT, maxStay, usedOn } from '../../lib/core';
import { useStore } from '../../lib/store';
import { countryName, date as nice, days, isRtl, monthYear, tr, weekdays } from '../../lib/i18n';
import { Button, Card, Flag, Screen, T, useTheme } from '../../ui/kit';

export default function Calendar() {
  const c = useTheme(), { spans, today } = useStore(), set = daySet(spans);
  const [shift, setShift] = useState(0), [picked, setPicked] = useState(today);
  const now = new Date(today * 864e5), first = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + shift, 1) / 864e5;
  const shown = new Date(first * 864e5), length = new Date(Date.UTC(shown.getUTCFullYear(), shown.getUTCMonth() + 1, 0)).getUTCDate();
  const blank = (shown.getUTCDay() + 6) % 7; // weeks start on Monday
  const tripOn = (d: number) => spans.find(t => t.a <= d && t.b >= d);
  const arrow = (by: number, icon: 'chevron-back' | 'chevron-forward', label: string) => <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => setShift(shift + by)} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={isRtl() ? (icon === 'chevron-back' ? 'chevron-forward' : 'chevron-back') : icon} size={24} color={c.primary} /></Pressable>;
  const left = LIMIT - usedOn(set, picked), trip = tripOn(picked), stay = maxStay(set, picked);
  return <Screen title={tr('tab.calendar')}>
    <Card style={{ padding: 10, gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>{arrow(-1, 'chevron-back', tr('cal.prev'))}<T kind="h2">{monthYear(first)}</T>{arrow(1, 'chevron-forward', tr('cal.next'))}</View>
      <View style={{ flexDirection: 'row' }}>{weekdays().map(d => <T key={d} kind="small" style={{ width: `${100 / 7}%`, textAlign: 'center' }}>{d}</T>)}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {Array.from({ length: blank }, (_, i) => <View key={'b' + i} style={{ width: `${100 / 7}%` }} />)}
        {Array.from({ length }, (_, i) => {
          const d = first + i, n = LIMIT - usedOn(set, d), t = tripOn(d);
          return <Pressable key={d} accessibilityRole="button" accessibilityState={{ selected: d === picked }} accessibilityLabel={`${nice(d)}. ${tr('cal.left', { n })}${t ? `. ${countryName(t.c)}` : ''}`} onPress={() => setPicked(d)} style={{ width: `${100 / 7}%`, padding: 2 }}>
            <View style={{ minHeight: 54, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 1, backgroundColor: t ? c.tint : 'transparent', borderWidth: 2, borderColor: d === picked ? c.primary : d === today ? c.line : 'transparent' }}>
              <T kind="bold">{i + 1}</T>
              <T color={n < 0 ? c.bad : c.mute} style={{ fontSize: 12, lineHeight: 14 }}>{n}</T>
              {t ? <Flag country={t.c} width={16} /> : <View style={{ height: 12 }} />}
            </View>
          </Pressable>;
        })}
      </View>
    </Card>
    <T kind="small">{tr('cal.note')}{spans.some(t => t.open) ? ' ' + tr('cal.openNote') : ''}</T>
    <Card>
      <T kind="h2">{nice(picked)}</T>
      <T kind="bold">{tr('cal.left', { n: left })}</T>
      {trip ? <><T>{tr(picked > today ? 'cal.planned' : 'cal.youIn', { country: countryName(trip.c) })}</T><Button quiet label={tr('cal.change')} onPress={() => router.push({ pathname: '/trip', params: { id: trip.id } })} /></>
        : <T>{stay ? tr('cal.stay', { days: days(stay) }) : tr('cal.noEntry')}</T>}
    </Card>
  </Screen>;
}
