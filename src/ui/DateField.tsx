import { createElement } from 'react';
import { View } from 'react-native';
import { F, T, useTheme } from './kit';

export function DateField({ label, value, onChange }: { label: string; value: string; onChange: (iso: string) => void }) {
  const c = useTheme();
  return <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottomWidth: 1, borderColor: c.line }}><T>{label}</T>
    {createElement('input', { type: 'date', 'aria-label': label, value, onChange: (e: { target: { value: string } }) => onChange(e.target.value), style: { fontFamily: F.b, fontSize: 17, padding: 8, borderRadius: 8, border: `1px solid ${c.line}`, background: c.card, color: c.ink, colorScheme: c.dark ? 'dark' : 'light' } })}</View>;
}
