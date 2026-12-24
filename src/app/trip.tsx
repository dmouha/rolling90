import { message, tr } from '../lib/i18n';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Switch, TextInput, View } from 'react-native';
import { toDay, toIso, tripError } from '../lib/core';
import { newId, useStore } from '../lib/store';
import { CountryPicker } from '../ui/CountryPicker';
import { DateField } from '../ui/DateField';
import { Button, column, F, T, useTheme } from '../ui/kit';
export default function TripScreen() {
  const c = useTheme(), { id } = useLocalSearchParams<{ id?: string }>(), { person, today, setTrips } = useStore(), old = person.trips.find(t => t.id === id);
  const [country, setCountry] = useState(old?.c ?? person.trips.at(-1)?.c ?? 'Spain'), [a, setA] = useState(old?.a ?? toIso(today - 7)), [b, setB] = useState(old?.b ?? toIso(today)), [still, setStill] = useState(old?.b === null);
  const [msg, setMsg] = useState(''), [title, setTitle] = useState(old?.title ?? '');
  // Opened straight from a link, there is no screen to go back to.
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const save = () => {
    const t = { id: old?.id ?? newId(), c: country, a, b: still ? null : b, title: title.trim() || undefined }, e = tripError(t, person.trips.filter(x => x.id !== t.id), today);
    if (e) return setMsg(message(e));
    setTrips(l => old ? l.map(x => x.id === t.id ? t : x) : [...l, t]); close();
  };
  const moveA = (v: string) => { setA(v); setMsg(''); if (toDay(v) > toDay(b)) setB(v) };
  return <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ ...column, padding: 20, gap: 20 }}>
    <View><CountryPicker value={country} onChange={setCountry} />
      <TextInput accessibilityLabel={tr('trip.titleLabel')} placeholder={tr('trip.titlePh')} placeholderTextColor={c.mute} value={title} onChangeText={setTitle} maxLength={60} style={{ minHeight: 56, borderBottomWidth: 1, borderColor: c.line, color: c.ink, fontFamily: F.r, fontSize: 17 }} /><DateField label={tr('arrived')} value={a} onChange={moveA} />
      <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: c.line }}><T>{tr('imStill')}</T><Switch accessibilityLabel={tr('imStill')} value={still} onValueChange={v => { setStill(v); setMsg('') }} trackColor={{ true: c.primary }} /></View>
      {!still && <DateField label={tr('left')} value={b} onChange={v => { setB(v); setMsg('') }} />}</View>
    <T kind="small">{tr('trip.bothCount')}</T>
    {!!msg && <T kind="bold" color={c.bad} accessibilityLiveRegion="assertive">{msg}</T>}
    <Button label={tr('trip.save')} onPress={save} />
    {old && <Button quiet bad label={tr('trip.delete')} onPress={() => { setTrips(l => l.filter(x => x.id !== old.id)); close() }} />}
  </ScrollView>;
}
