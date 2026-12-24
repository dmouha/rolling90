import { tr } from '../lib/i18n';
import { ScrollView, View } from 'react-native';
import { saveBackup } from '../lib/backup';
import { isAndroid, isIos, useInstallPrompt } from '../lib/device';
import { backedUp, tripCount } from '../lib/state';
import { useStore } from '../lib/store';
import { Stamp } from './Empty';
import { Button, Card, column, T, useTheme } from './kit';
import { Restore } from './Restore';

/** iPhone: the Home Screen app has its own storage, empty at first. Elsewhere the installed app keeps the browser's data. */
export function Install({ onClose }: { onClose: () => void }) {
  return isIos() ? <Iphone onClose={onClose} /> : <Other onClose={onClose} />;
}
function Other({ onClose }: { onClose: () => void }) {
  const c = useTheme(), prompt = useInstallPrompt();
  return <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ ...column, padding: 24, gap: 18 }}>
    <View style={{ alignItems: 'center', gap: 14 }}><Stamp icon="download" /><T kind="title" style={{ textAlign: 'center' }}>{tr('inst.title')}</T></View>
    <T style={{ textAlign: 'center' }}>{tr('inst.why')}</T>
    {prompt ? <Button label={tr('inst.button')} onPress={() => { void prompt().then(yes => { if (yes) onClose() }) }} />
      : <Card><T kind="h2">{tr('inst.how')}</T>{isAndroid() ? <><T>{tr('inst.android1')}</T><T>{tr('inst.android2')}</T></> : <T>{tr('inst.desktop')}</T>}</Card>}
    <Button quiet label={tr('inst.skip')} onPress={onClose} />
  </ScrollView>;
}
function Iphone({ onClose }: { onClose: () => void }) {
  const c = useTheme(), { state, today, update } = useStore(), count = tripCount(state);
  return <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ ...column, padding: 24, gap: 18 }}>
    <View style={{ alignItems: 'center', gap: 14 }}><Stamp icon="phone-portrait" /><T kind="title" style={{ textAlign: 'center' }}>{tr(count ? 'install.moveTitle' : 'install.addTitle')}</T></View>
    <T>{tr(count ? 'install.whyNow' : 'install.whyBefore')}</T>
    {!!count && <Card><T kind="h2">{tr('install.saveTitle')}</T><T>{tr('install.saveText')}</T>
      <Button label={tr('bk.save')} onPress={() => { saveBackup(state, today); update(s => backedUp(s, today)) }} /></Card>}
    <Card><T kind="h2">{tr(count ? 'install.add2' : 'install.add1')}</T>
      <T>{tr('install.share')}</T><T>{tr('install.choose')}</T></Card>
    <Card><T kind="h2">{tr(count ? 'install.openTitle' : 'install.thenTitle')}</T>
      {count ? <T>{tr('install.openText')}</T> : <><T>{tr('install.thenText')}</T><Restore onRestore={r => update(s => ({ ...r, lang: s.lang }))} /></>}</Card>
    <Button quiet label={tr(count ? 'close' : 'install.stay')} onPress={onClose} />
  </ScrollView>;
}
