import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, TextInput, View } from 'react-native';
import { saveBackup } from '../../lib/backup';
import { toDay } from '../../lib/core';
import { date as nice, LANG_NAMES, language, LANGS, personName, tr } from '../../lib/i18n';
import { isInstalled, isIos } from '../../lib/device';
import { PRIVACY_URL, SUPPORT_EMAIL, SUPPORT_URL } from '../../lib/config';
import { fingerprint, icsFile, reminders } from '../../lib/ics';
import { makePdf } from '../../lib/pdfDraw';
import { backedUp, tripCount } from '../../lib/state';
import { newId, State, useStore } from '../../lib/store';
import { download, shareOrDownload } from '../../lib/web';
import { Restore } from '../../ui/Restore';
import { Button, Card, F, Screen, T, useTheme } from '../../ui/kit';

const Link = ({ label, url }: { label: string; url: string }) => <T kind="bold" color={useTheme().primary} accessibilityRole="link" onPress={() => Linking.openURL(url)} style={{ paddingVertical: 11 }}>{label}</T>;
export default function More() {
  const c = useTheme(), { state, person, today, update } = useStore();
  const [name, setName] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const [before, setBefore] = useState<State | null>(null), [kept, setKept] = useState(false);
  useEffect(() => { navigator.storage?.persisted?.().then(setKept).catch(() => { }) }, []);
  const pdf = async () => { setBusy(true); setError(''); try { await shareOrDownload(`${tr('pdf.file')}.pdf`, await makePdf(person, today)) } catch (e) { console.warn('pdf', e); setError(tr('rec.failed')) } finally { setBusy(false) } };
  const save = () => { saveBackup(state, today); update(s => backedUp(s, today)) };
  const restore = (next: State) => { setBefore(state); update(s => ({ ...next, lang: s.lang })) };
  const count = reminders(state.people, today).length, mark = fingerprint(state.people, today), stale = state.ics !== undefined && state.ics !== mark;
  const addReminders = () => { download('rolling90-reminders.ics', icsFile(state.people, today), 'text/calendar'); update(s => ({ ...s, ics: mark })) };
  const remove = () => { if (window.confirm(tr('fam.confirm', { name: personName(person.name) }))) update(s => ({ ...s, cur: 0, people: s.people.filter(p => p.id !== person.id) })) };
  const input = { flex: 1, minHeight: 50, borderWidth: 1, borderColor: c.line, borderRadius: 12, paddingHorizontal: 14, color: c.ink, backgroundColor: c.card, fontFamily: F.r, fontSize: 17 } as const;
  return <Screen title={tr('tab.more')}>
    <Card><T kind="h2">{tr('language')}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{LANGS.map(l => <Button key={l} quiet={l !== language()} label={LANG_NAMES[l]} onPress={() => update(s => ({ ...s, lang: l }))} style={{ minHeight: 44 }} />)}</View></Card>
    <Card><T kind="h2">{tr('rem.title')}</T><T kind="small">{tr('rem.text')}</T>
      {stale && <T kind="bold" color={c.bad} accessibilityLiveRegion="polite">{tr('rem.stale')}</T>}
      {count ? <Button label={tr('rem.add')} onPress={addReminders} /> : <T>{tr('rem.none')}</T>}</Card>
    <Card><T kind="h2">{tr('rec.title')}</T><T kind="small">{person.name === 'Me' ? tr('rec.textMe') : tr('rec.text', { name: person.name })}</T><Button quiet disabled={busy} label={tr(busy ? 'rec.busy' : 'rec.create')} onPress={pdf} />
      {!!error && <T color={c.bad}>{error}</T>}</Card>
    <Card><T kind="h2">{tr('bk.title')}</T>
      <T kind="bold">{state.backupAt ? tr('bk.last', { date: nice(toDay(state.backupAt)) }) : tr('bk.never')}</T>
      <T kind="small">{tr('bk.plain')}</T>
      <Button label={tr('bk.save')} onPress={save} />
      <Restore losing={tripCount(state)} onRestore={restore} />
      {before && <><T kind="bold" accessibilityLiveRegion="polite">{tr('bk.restored')}</T><Button quiet label={tr('bk.undo')} onPress={() => { update(() => before); setBefore(null) }} /></>}</Card>
    <Card><T kind="h2">{tr('where.title')}</T>
      <T>{tr(isInstalled() ? 'where.app' : 'where.browser')}</T>
      <T>{tr('where.erase')}</T>
      <T>{tr(kept ? 'where.kept' : 'where.notKept')}</T>
      {!isInstalled() && <Button quiet label={tr(isIos() ? 'install.button' : 'inst.button')} onPress={() => router.push('/install')} />}</Card>
    <Card><T kind="h2">{tr('fam.title')}</T>
      <T kind="small">{tr('fam.nameShown')}</T><TextInput key={person.id} accessibilityLabel={tr('fam.name')} style={[input, { flex: 0 }]} defaultValue={personName(person.name)} maxLength={40} onBlur={e => { const v = ((e.target as unknown as HTMLInputElement).value || '').trim(); if (v && v !== personName(person.name)) update(s => ({ ...s, people: s.people.map(p => p.id === person.id ? { ...p, name: v } : p) })) }} />
      <View style={{ flexDirection: 'row', gap: 10 }}><TextInput accessibilityLabel={tr('fam.newLabel')} placeholder={tr('fam.addPh')} placeholderTextColor={c.mute} style={input} value={name} onChangeText={setName} maxLength={40} /><Button label={tr('fam.add')} disabled={!name.trim()} onPress={() => { const n = name.trim(); setName(''); update(s => ({ ...s, cur: s.people.length, people: [...s.people, { id: newId(), name: n, trips: [] }] })) }} /></View>
      {state.people.length > 1 && <Button quiet bad label={tr('fam.remove', { name: personName(person.name) })} onPress={remove} />}</Card>
    <View style={{ gap: 8 }}><T kind="h2">{tr('how.title')}</T>
      <T>{tr('how.rule')}</T>
      <T>{tr('how.except')}</T>
      <T>{tr('how.disclaimer')}</T>
      <Link label={tr('how.official')} url="https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/short-stay-calculator_en" /></View>
    <View><T kind="h2">{tr('privacy.title')}</T><T style={{ marginTop: 8 }}>{tr('privacy.text')}</T>
      {!!SUPPORT_URL && <Link label={tr('support')} url={SUPPORT_URL} />}{!!PRIVACY_URL && <Link label={tr('privacy.title')} url={PRIVACY_URL} />}{!!SUPPORT_EMAIL && <Link label={SUPPORT_EMAIL} url={`mailto:${SUPPORT_EMAIL}`} />}</View>
  </Screen>;
}
