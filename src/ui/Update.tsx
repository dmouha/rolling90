import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { tr } from '../lib/i18n';
import { Button, column, T, useTheme } from './kit';

/** Installs the offline copy. A newer version waits until the person accepts it; saved trips are not touched. */
export function Update() {
  const c = useTheme(), [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  useEffect(() => {
    if (__DEV__ || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/rolling90/sw.js').then(r => {
      const check = () => { if (r.waiting && navigator.serviceWorker.controller) setWaiting(r.waiting) };
      check();
      r.addEventListener('updatefound', () => r.installing?.addEventListener('statechange', check));
    }).catch(e => console.warn('offline', e));
  }, []);
  if (!waiting) return null;
  const apply = () => { navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true }); waiting.postMessage('update') };
  return <View accessibilityLiveRegion="polite" style={[column, { position: 'absolute', bottom: 80, left: 0, right: 0, paddingHorizontal: 16 }]}>
    <View style={{ backgroundColor: c.card, borderColor: c.primary, borderWidth: 2, borderRadius: 14, padding: 14, gap: 8 }}><T kind="bold">{tr('update.text')}</T><Button label={tr('update.button')} onPress={apply} /></View>
  </View>;
}
