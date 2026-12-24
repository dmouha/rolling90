import { personName, tr } from '../../lib/i18n';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { badDays, daySet, Span } from '../../lib/core';
import { useStore } from '../../lib/store';
import { Empty } from '../../ui/Empty';
import { Button, Card, Screen, T, useTheme } from '../../ui/kit';
import { Pass } from '../../ui/Pass';

export default function Trips() {
  const c = useTheme(), { spans, today, undo, clearUndo, person, state } = useStore(), set = daySet(spans);
  const add = () => router.push('/trip');
  const groups: [string, Span[]][] = [
    ['upcoming', spans.filter(t => t.a > today).sort((x, y) => x.a - y.a)],
    ['now', spans.filter(t => t.a <= today && t.b >= today)],
    ['past', spans.filter(t => t.b < today).sort((x, y) => y.a - x.a)],
  ];
  return <Screen title={state.people.length > 1 ? tr('trips.of', { name: personName(person.name) }) : tr('tab.trips')}>
    {undo && <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 }}><T kind="bold">{tr('trips.updated')}</T><View style={{ flexDirection: 'row', gap: 20 }}><Pressable accessibilityRole="button" hitSlop={10} onPress={undo} style={{ minHeight: 44, justifyContent: 'center' }}><T kind="bold" color={c.primary}>{tr('undo')}</T></Pressable><Pressable accessibilityRole="button" accessibilityLabel={tr('dismiss')} hitSlop={10} onPress={clearUndo} style={{ minHeight: 44, justifyContent: 'center' }}><Ionicons name="close" size={22} color={c.mute} /></Pressable></View></Card>}
    {spans.length ? <Button label={tr('add.trip')} onPress={add} /> : <Empty icon="ticket" title={tr('trips.none')} text={tr('trips.noneText')}><Button label={tr('add.trip')} onPress={add} /></Empty>}
    {groups.filter(g => g[1].length).map(([title, list]) => <View key={title} style={{ gap: 12 }}><T kind="h2">{tr(title)}</T>
      {list.map(t => <Pass key={t.id} trip={t} over={badDays(set, t).length} onPress={() => router.push({ pathname: '/trip', params: { id: t.id } })} />)}</View>)}
  </Screen>;
}
