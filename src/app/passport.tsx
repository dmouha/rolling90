import { countryName, date as nice, days, personName, tr } from '../lib/i18n';
import { ScrollView, View } from 'react-native';
import { daySet, LIMIT, usedOn, WINDOW } from '../lib/core';
import { useStore } from '../lib/store';
import { column, F, Flag, T } from '../ui/kit';

// Always black on white with very large figures: it is read across a counter, at arm's length.
const ink = '#000000';
export default function Passport() {
  const { spans, today, person } = useStore(), set = daySet(spans), used = usedOn(set, today);
  const recent = spans.filter(t => t.a <= today && t.b > today - WINDOW).sort((x, y) => y.a - x.a);
  const big = { fontFamily: F.x, fontSize: 96, lineHeight: 104 } as const;
  return <ScrollView style={{ backgroundColor: '#ffffff' }} contentContainerStyle={[column, { padding: 20, gap: 16 }]}>
    <T kind="h2" color={ink}>Schengen 90/180{person.name === 'Me' ? '' : `: ${personName(person.name)}`}</T>
    <View accessible accessibilityLabel={tr('dial.aria', { used })}><T color={ink} style={big}>{used} / {LIMIT}</T><T color={ink} style={{ fontFamily: F.b, fontSize: 26, lineHeight: 32 }}>{tr('pp.used')}</T></View>
    <T color={ink} style={{ fontFamily: F.b, fontSize: 26, lineHeight: 32 }}>{tr(used > LIMIT ? 'pp.overOn' : 'pp.leftOn', { days: days(Math.abs(LIMIT - used)), date: nice(today) })}</T>
    <View style={{ borderTopWidth: 3, borderColor: ink }}>{recent.map(t => <View key={t.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderColor: '#999999' }}>
      <Flag country={t.c} /><View style={{ flex: 1 }}><T color={ink} style={{ fontFamily: F.b, fontSize: 22, lineHeight: 28 }}>{countryName(t.c)}</T><T color={ink}>{t.title ? t.title + '. ' : ''}{t.open ? tr('pp.toToday', { from: nice(t.a) }) : tr('range', { from: nice(t.a), to: nice(t.b) })}</T></View>
      <T color={ink} style={{ fontFamily: F.x, fontSize: 26, lineHeight: 30 }}>{Math.min(t.b, today) - Math.max(t.a, today - WINDOW + 1) + 1}</T>
    </View>)}</View>
    <T color={ink}>{tr('record.note')}</T>
  </ScrollView>;
}
