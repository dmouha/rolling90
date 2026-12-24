import { language, tr } from '../lib/i18n';
import { Update } from '../ui/Update';
import { Archivo_500Medium, Archivo_700Bold, Archivo_800ExtraBold, useFonts } from '@expo-google-fonts/archivo';
import { Stack } from 'expo-router';
import { NotoSans_500Medium, NotoSans_700Bold } from '@expo-google-fonts/noto-sans';
import { NotoSansArabic_500Medium, NotoSansArabic_700Bold } from '@expo-google-fonts/noto-sans-arabic';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { isInstalled, isIos } from '../lib/device';
import { StoreProvider, useStore } from '../lib/store';
import { Failed } from '../ui/Failed';
import { Install } from '../ui/Install';
import { F, useTheme } from '../ui/kit';
import { Welcome } from '../ui/Welcome';

function Screens() {
  const c = useTheme(), { state, update } = useStore();
  const empty = state.people.every(p => !p.trips.length);
  if (!state.seen && empty) return <Welcome onDone={() => update(s => ({ ...s, seen: true }))} onRestore={r => update(s => ({ ...r, lang: s.lang }))} />;
  if (empty && !state.noInstall && !isInstalled()) return <Install onClose={() => update(s => ({ ...s, noInstall: true }))} />;
  const modal = { presentation: 'modal', headerShown: true, headerTitleStyle: { fontFamily: F.b }, headerStyle: { backgroundColor: c.bg }, headerTintColor: c.ink } as const;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
    <Stack.Screen name="(tabs)" />
    <Stack.Screen name="trip" options={{ ...modal, title: tr('title.trip') }} />
    <Stack.Screen name="passport" options={{ ...modal, title: tr('title.passport') }} />
    <Stack.Screen name="install" options={{ ...modal, title: tr(isIos() ? 'title.home' : 'inst.button') }} />
  </Stack>;
}
// A new language redraws every screen.
function Localised() { useStore(); return <><Screens key={language()} /><Update /></> }
export default function Layout() {
  const [fonts, fontError] = useFonts({ Archivo_500Medium, Archivo_700Bold, Archivo_800ExtraBold, NotoSans_500Medium, NotoSans_700Bold, NotoSansArabic_500Medium, NotoSansArabic_700Bold });
  return <SafeAreaProvider><StoreProvider failed={(raw, replace) => <Failed raw={raw} replace={replace} />}>
    {(fonts || !!fontError) && <Localised />}
  </StoreProvider></SafeAreaProvider>;
}
