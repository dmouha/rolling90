import { getLocales } from 'expo-localization';
import { isRtl, pickLanguage, setLanguage, tr } from './i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { localToday, Span, span, Trip, withTrips } from './core';
import { changed, Person, readStored, State, tripCount } from './state';

export { newId } from './state';
export type { Person, State };
const KEY = 'rolling90';
type Ctx = { state: State; person: Person; spans: Span[]; today: number; update: (f: (s: State) => State) => void; setTrips: (f: (t: Trip[]) => Trip[]) => void; undo: (() => void) | null; clearUndo: () => void };
const C = createContext<Ctx | null>(null);
export const useStore = () => { const c = use(C); if (!c) throw new Error('StoreProvider is missing'); return c };

export function StoreProvider({ children, failed }: { children: ReactNode; failed: (raw: string | null, replace: (s: State) => void) => ReactNode }) {
  const [state, setState] = useState<State | null>(null), [error, setError] = useState<{ raw: string | null } | null>(null), [today, setToday] = useState(localToday), [prev, setPrev] = useState<{ id: string; trips: Trip[] } | null>(null);
  const live = useRef<State | null>(null);
  useEffect(() => {
    let raw: string | null = null;
    // If reading fails, stop here: never save an empty list over real trips.
    const load = () => AsyncStorage.getItem(KEY).then(async v => {
      raw = v;
      live.current = readStored(v);
      // If this version cannot read some of it, keep the original before anything is saved over it.
      if (v && tripCount(live.current) < tripCount(JSON.parse(v))) await AsyncStorage.setItem(KEY + '.kept', v);
      setState(live.current);
    }).catch(() => setError({ raw }));
    void load();
    navigator.storage?.persist?.().catch(() => { });
    // Another tab saved: take its data, so this one does not write old data over it.
    const other = (e: StorageEvent) => { if (e.key === KEY) void load() };
    window.addEventListener('storage', other);
    const s = AppState.addEventListener('change', a => { if (a === 'active') setToday(localToday()) });
    return () => { window.removeEventListener('storage', other); s.remove() };
  }, []);
  const put = useCallback((s: State) => { live.current = s; setState(s); AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => window.alert(tr('save.failed'))) }, []);
  // Only ever called after the person confirmed a backup: the unreadable data is kept aside first.
  const replace = useCallback((s: State) => { void (async () => { if (error?.raw) await AsyncStorage.setItem(KEY + '.kept', error.raw); put(s); setError(null) })().catch(() => window.alert(tr('save.failed'))) }, [error, put]);
  const update = useCallback((f: (s: State) => State) => { if (live.current) put(changed(live.current, f(live.current), localToday())) }, [put]);
  const value = useMemo<Ctx | null>(() => {
    if (!state) return null;
    const person = state.people[state.cur];
    return { state, person, today, update, spans: person.trips.map(t => span(t, today)),
      setTrips: f => { setPrev(person); update(s => ({ ...s, people: withTrips(s.people, person.id, f(person.trips)) })) },
      undo: prev?.id === person.id ? () => { update(s => ({ ...s, people: withTrips(s.people, prev.id, prev.trips) })); setPrev(null) } : null, clearUndo: () => setPrev(null) };
  }, [state, today, prev, update]);
  // Set before anything below renders, so every sentence comes out in the chosen language.
  const lang = state?.lang ?? pickLanguage(getLocales()[0]?.languageTag ?? 'en');
  setLanguage(lang);
  document.documentElement.lang = lang; document.documentElement.dir = isRtl() ? 'rtl' : 'ltr';
  if (error) return failed(error.raw, replace);
  return value && <C value={value}>{children}</C>;
}
