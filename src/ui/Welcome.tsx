import { tr } from '../lib/i18n';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Stamp } from './Empty';
import type { State } from '../lib/state';
import { Button, column, T, useTheme } from './kit';
import { Restore } from './Restore';

const pages = ['today', 'airplane', 'lock-closed'] as const;
export function Welcome({ onDone, onRestore }: { onDone: () => void; onRestore: (s: State) => void }) {
  const c = useTheme(), [i, setI] = useState(0), icon = pages[i];
  return <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ ...column, flexGrow: 1, padding: 24, gap: 20 }}>
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 }}><Stamp icon={icon} /><T kind="title" style={{ textAlign: 'center' }}>{tr(`welcome.t${i + 1}`)}</T><T style={{ textAlign: 'center' }}>{tr(`welcome.p${i + 1}`)}</T></View>
    <View accessible accessibilityLabel={tr('welcome.step', { n: i + 1 })} style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>{pages.map((_, k) => <View key={k} style={{ width: k === i ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: k === i ? c.primary : c.line }} />)}</View>
    <Button label={tr(i < 2 ? 'next' : 'start')} onPress={() => (i < 2 ? setI(i + 1) : onDone())} />
    <Button quiet label={tr('skip')} onPress={onDone} style={{ borderColor: 'transparent', opacity: i < 2 ? 1 : 0 }} />
    <Restore onRestore={onRestore} />
  </ScrollView>;
}
