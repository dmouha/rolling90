import { date, message, personName, tr } from '../lib/i18n';
import { createElement, useRef, useState } from 'react';
import { View } from 'react-native';
import { toDay, toIso } from '../lib/core';
import { readBackup, State } from '../lib/state';
import { Button, T, useTheme } from './kit';

/** Pick a backup file, see what is in it, then confirm. `losing` is what the restore would replace. */
export function Restore({ losing, onRestore }: { losing?: number; onRestore: (s: State) => void }) {
  const c = useTheme(), file = useRef<HTMLInputElement>(null);
  const [found, setFound] = useState<{ state: State; savedAt: string } | null>(null), [error, setError] = useState('');
  const open = async (f?: File) => { if (!f) return; try { setFound(readBackup(await f.text())); setError('') } catch (e) { setFound(null); setError((e as Error).message) } };
  return <View style={{ gap: 10 }}>
    <Button quiet label={tr('bk.restore')} onPress={() => file.current?.click()} />
    {createElement('input', { ref: file, type: 'file', accept: '.json,application/json', 'aria-label': tr('bk.fileLabel'), style: { display: 'none' }, onChange: (e: { target: HTMLInputElement }) => { void open(e.target.files?.[0]); e.target.value = '' } })}
    {found && <View style={{ gap: 8, borderTopWidth: 1, borderColor: c.line, paddingTop: 12 }}>
      <T kind="bold">{tr('bk.of', { date: Number.isNaN(toDay(found.savedAt)) ? found.savedAt : date(toDay(found.savedAt)) })}</T>
      {found.state.people.map(p => <T key={p.id}>{personName(p.name)}: {tr('trips', { count: p.trips.length })}{p.trips.length ? `, ${tr('range', { from: date(toDay(p.trips.map(t => t.a).sort()[0])), to: date(toDay(p.trips.map(t => t.b ?? toIso(Math.floor(Date.now() / 864e5))).sort().at(-1))) })}` : ''}</T>)}
      {!!losing && <T color={c.bad}>{tr('bk.replaces', { trips: tr('trips', { count: losing }) })}</T>}
      <Button bad={!!losing} label={tr(losing ? 'bk.replace' : 'bk.restoreThese')} onPress={() => { onRestore({ ...found.state, backupAt: found.savedAt, since: found.savedAt, asked: true, noInstall: true }); setFound(null) }} />
      <Button quiet label={tr('cancel')} onPress={() => setFound(null)} />
    </View>}
    {!!error && <T kind="bold" color={c.bad} accessibilityLiveRegion="polite">{message(error)}</T>}
  </View>;
}
