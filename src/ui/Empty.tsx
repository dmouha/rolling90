import Ionicons from '@expo/vector-icons/Ionicons';
import { ComponentProps, ReactNode } from 'react';
import { View } from 'react-native';
import { T, useTheme } from './kit';

export function Stamp({ icon }: { icon: ComponentProps<typeof Ionicons>['name'] }) {
  const c = useTheme();
  return <View style={{ width: 132, height: 132, borderRadius: 66, borderWidth: 3, borderColor: c.primary, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] }}>
    <View style={{ width: 108, height: 108, borderRadius: 54, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.primary, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={52} color={c.primary} /></View>
  </View>;
}
export const Empty = ({ icon, title, text, children }: { icon: ComponentProps<typeof Ionicons>['name']; title: string; text: string; children?: ReactNode }) =>
  <View style={{ alignItems: 'center', gap: 14, paddingVertical: 24 }}><Stamp icon={icon} /><T kind="h2" style={{ textAlign: 'center' }}>{title}</T><T style={{ textAlign: 'center' }}>{text}</T>{children && <View style={{ alignSelf: 'stretch', gap: 10 }}>{children}</View>}</View>;
