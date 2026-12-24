import { useSyncExternalStore } from 'react';

export const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isInstalled = () => (navigator as { standalone?: boolean }).standalone === true || window.matchMedia('(display-mode: standalone)').matches;
export const isAndroid = () => /Android/.test(navigator.userAgent);

// Chrome and Edge announce that they can install the app, possibly before the first screen: listen from the start.
type Prompt = Event & { prompt: () => Promise<unknown>; userChoice: Promise<{ outcome: string }> };
let saved: Prompt | null = null;
const watchers = new Set<() => void>(), set = (e: Prompt | null) => { saved = e; watchers.forEach(f => f()) };
const watch = (f: () => void) => { watchers.add(f); return () => { watchers.delete(f) } };
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); set(e as Prompt) });
window.addEventListener('appinstalled', () => set(null));
/** Opens the browser's own install window; null when the browser does not offer one. Resolves to true if accepted. */
export function useInstallPrompt() {
  const e = useSyncExternalStore(watch, () => saved);
  return e && (async () => { set(null); await e.prompt(); return (await e.userChoice).outcome === 'accepted' });
}
