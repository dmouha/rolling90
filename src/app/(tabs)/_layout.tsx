import { tr } from '../../lib/i18n';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, useTheme } from '../../ui/kit';
const tabs: [string, string, ComponentProps<typeof Ionicons>['name']][] = [['index', 'tab.today', 'today'], ['calendar', 'tab.calendar', 'calendar'], ['plan', 'tab.plan', 'airplane'], ['trips', 'tab.trips', 'ticket'], ['more', 'tab.more', 'ellipsis-horizontal-circle']];
export default function TabLayout() {
  const c = useTheme(), bottom = useSafeAreaInsets().bottom;
  // The explicit height and line height stop web browsers from cutting off the labels.
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.primary, tabBarInactiveTintColor: c.mute, tabBarStyle: { backgroundColor: c.bg, borderTopColor: c.line, height: 64 + bottom, paddingBottom: bottom }, tabBarLabelStyle: { fontFamily: F.b, fontSize: 12, lineHeight: 18 } }}>
    {tabs.map(([name, title, icon]) => <Tabs.Screen key={name} name={name} options={{ title: tr(title), tabBarIcon: ({ color }) => <Ionicons name={icon} color={String(color)} size={23} /> }} />)}
  </Tabs>;
}
