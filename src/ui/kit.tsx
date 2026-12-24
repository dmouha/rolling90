import { ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextProps, useColorScheme, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLAGS } from '../lib/flags';

// Passport paper, burgundy cover, blue visa ink.
const light = { bg: '#f4edf0', card: '#ffffff', ink: '#2a0b17', mute: '#6b4a55', line: '#d9c3cb', primary: '#6d1431', onPrimary: '#ffffff', tint: '#ecd6dd', stamp: '#1f4e79', bad: '#b3261e', dark: false };
const dark: typeof light = { bg: '#1b0c12', card: '#2c141e', ink: '#f8e9ec', mute: '#d0aeb7', line: '#5a3040', primary: '#f2a9bb', onPrimary: '#2a0b17', tint: '#4a2030', stamp: '#9cc4ee', bad: '#ff9d92', dark: true };
export const useTheme = () => (useColorScheme() === 'dark' ? dark : light);
// Archivo has no Cyrillic or Arabic: Noto takes over for those letters.
export const F = { r: 'Archivo_500Medium, NotoSans_500Medium, NotoSansArabic_500Medium', b: 'Archivo_700Bold, NotoSans_700Bold, NotoSansArabic_700Bold', x: 'Archivo_800ExtraBold, NotoSans_700Bold, NotoSansArabic_700Bold' };

export function T({ kind = 'body', color, style, ...p }: TextProps & { kind?: keyof typeof S; color?: string }) {
  const c = useTheme();
  return <Text {...p} accessibilityRole={p.accessibilityRole ?? (kind === 'title' || kind === 'h2' ? 'header' : undefined)} style={[S[kind], { color: color ?? (kind === 'small' ? c.mute : c.ink) }, style]} />;
}
const S = StyleSheet.create({
  title: { fontFamily: F.x, fontSize: 32, lineHeight: 37 }, h2: { fontFamily: F.b, fontSize: 21, lineHeight: 27 },
  body: { fontFamily: F.r, fontSize: 17, lineHeight: 25 }, bold: { fontFamily: F.b, fontSize: 17, lineHeight: 24 }, small: { fontFamily: F.r, fontSize: 15, lineHeight: 21 },
});
export const column = { width: '100%', maxWidth: 560, alignSelf: 'center' } as const;
export function Screen({ title, children }: { title: string; children: ReactNode }) {
  const c = useTheme(), i = useSafeAreaInsets();
  return <ScrollView style={{ backgroundColor: c.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...column, paddingTop: i.top + 20, paddingBottom: 40, paddingHorizontal: 20, gap: 20 }}><T kind="title">{title}</T>{children}</ScrollView>;
}
export function Button({ label, onPress, quiet, bad, disabled, style }: { label: string; onPress: () => void; quiet?: boolean; bad?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const c = useTheme(), k = bad ? c.bad : c.primary;
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [{ minHeight: 52, borderRadius: 12, borderWidth: 1.5, borderColor: k, backgroundColor: quiet ? 'transparent' : k, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 10, opacity: disabled ? 0.45 : pressed ? 0.7 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}><T kind="bold" color={quiet ? k : c.onPrimary} style={{ textAlign: 'center' }}>{label}</T></Pressable>;
}
export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[{ backgroundColor: useTheme().card, borderRadius: 16, padding: 18, gap: 10 }, style]}>{children}</View>;
export const Flag = ({ country, width = 36 }: { country: string; width?: number }) => <Image accessibilityIgnoresInvertColors accessible={false} source={{ uri: FLAGS[country] }} style={{ width, height: width * 0.75, borderRadius: width / 12, borderWidth: StyleSheet.hairlineWidth, borderColor: '#00000033' }} />;
