import { tr } from '../lib/i18n';
import { ScrollView } from 'react-native';
import type { State } from '../lib/state';
import { download } from '../lib/web';
import { Button, column, T, useTheme } from './kit';
import { Restore } from './Restore';

export function Failed({ raw, replace }: { raw: string | null; replace: (s: State) => void }) {
  const c = useTheme();
  return <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ ...column, padding: 24, gap: 16 }}>
    <T kind="title">{tr('fail.title')}</T>
    <T>{tr('fail.text')}</T>
    <Button label={tr('fail.retry')} onPress={() => window.location.reload()} />
    {raw !== null && <Button quiet label={tr('fail.raw')} onPress={() => download('rolling90-unreadable.txt', raw, 'text/plain')} />}
    <Restore onRestore={replace} />
  </ScrollView>;
}
