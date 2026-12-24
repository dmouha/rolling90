import { Pressable, View } from 'react-native';
import type { Span } from '../lib/core';
import { countryName, date as nice, days, isRtl, tr } from '../lib/i18n';
import { F, Flag, T, useTheme } from './kit';

/** A trip as a boarding pass: the journey on the left, the tear-off stub with its length. */
export function Pass({ trip: t, over, onPress }: { trip: Span; over: number; onPress: () => void }) {
  const c = useTheme(), notch = { position: 'absolute', ...(isRtl() ? { right: -9 } : { left: -9 }), width: 18, height: 18, borderRadius: 9, backgroundColor: c.bg } as const;
  return <Pressable accessibilityRole="button" accessibilityHint={tr('trip.hint')} onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', backgroundColor: c.card, borderRadius: 16, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Flag country={t.c} /><View style={{ flex: 1 }}><T kind="h2">{countryName(t.c)}</T>{!!t.title && <T kind="small">{t.title}</T>}</View></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 22, rowGap: 8 }}><View><T kind="small">{tr('arrive')}</T><T kind="bold">{nice(t.a)}</T></View><View><T kind="small">{tr('leave')}</T><T kind="bold">{t.open ? tr('stillThere') : nice(t.b)}</T></View></View>
      {!!over && <T kind="small" color={c.bad}>{tr('over.by', { days: days(over) })}</T>}
    </View>
    <View style={{ width: 84, ...(isRtl() ? { borderRightWidth: 2 } : { borderLeftWidth: 2 }), borderStyle: 'dashed', borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[notch, { top: -9 }]} /><View style={[notch, { bottom: -9 }]} />
      <T color={c.primary} style={{ fontSize: 32, lineHeight: 36, fontFamily: F.x }}>{t.b - t.a + 1}</T><T kind="small">{tr('dayUnit', { count: t.b - t.a + 1 })}</T>
    </View>
  </Pressable>;
}
