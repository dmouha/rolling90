import { countryName, language, tr } from '../lib/i18n';
import { useState } from 'react';
import { FlatList, Modal, Pressable, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COUNTRIES } from '../lib/core';
import { Button, column, F, Flag, T, useTheme } from './kit';
export function CountryPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  const c = useTheme(), [open, setOpen] = useState(false), [q, setQ] = useState('');
  const has = (s: string) => s.toLocaleLowerCase(language()).includes(q.trim().toLocaleLowerCase(language()));
  const found = COUNTRIES.filter(x => has(x) || has(countryName(x))).sort((x, y) => countryName(x).localeCompare(countryName(y), language()));
  const close = () => { setOpen(false); setQ('') }, pick = (x: string) => { onChange(x); close() };
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={`${tr('trip.country')}, ${countryName(value)}`} onPress={() => setOpen(true)} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: c.line }}><T>{tr('trip.country')}</T><View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Flag country={value} width={28} /><T kind="bold" color={c.primary}>{countryName(value)}</T></View></Pressable>
    <Modal visible={open} animationType="slide" onRequestClose={close}><SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}><View style={[column, { flex: 1, padding: 20, gap: 12 }]}>
      <T kind="title">{tr('trip.country')}</T>
      <TextInput accessibilityLabel={tr('search.label')} placeholder={tr('search')} placeholderTextColor={c.mute} value={q} onChangeText={setQ} autoFocus onSubmitEditing={() => found[0] && pick(found[0])} style={{ minHeight: 50, borderWidth: 1, borderColor: c.line, borderRadius: 12, paddingHorizontal: 14, color: c.ink, backgroundColor: c.card, fontFamily: F.r, fontSize: 17 }} />
      <FlatList data={found} keyExtractor={x => x} initialNumToRender={29} keyboardShouldPersistTaps="handled" ListEmptyComponent={<T>{tr('search.none', { q })}</T>}
        renderItem={({ item }) => <Pressable accessibilityRole="button" accessibilityState={{ selected: item === value }} onPress={() => pick(item)} style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1, borderColor: c.line }}><Flag country={item} width={32} /><T kind={item === value ? 'bold' : 'body'} color={item === value ? c.primary : undefined}>{countryName(item)}</T></Pressable>} />
      <Button quiet label={tr('cancel')} onPress={close} />
    </View></SafeAreaView></Modal></>;
}
