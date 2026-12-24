import { tr } from '../lib/i18n';
import { useEffect, useState } from 'react';
import { F, useTheme } from './kit';

/** Counts from the previous value to the new one; jumps straight there if motion is reduced. */
function useCount(target: number) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return setN(target);
    let frame = 0, start = 0; const from = n;
    const step = (t: number) => { start ||= t; const k = Math.min(1, (t - start) / 700); setN(Math.round(from + (target - from) * (1 - (1 - k) ** 3))); if (k < 1) frame = requestAnimationFrame(step) };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return n;
}
/** The entry stamp: one tick for each of the 90 days, the used ones inked. */
export function Dial({ left, label }: { left: number; label: string }) {
  const c = useTheme(), shown = useCount(left), used = Math.min(90, Math.max(0, 90 - shown)), ink = left < 0 ? c.bad : c.primary;
  return <svg viewBox="0 0 340 340" role="img" aria-label={`${Math.abs(left)} ${label}. ${tr('dial.aria', { used: 90 - left })}`} style={{ width: '100%', maxWidth: 320, alignSelf: 'center', display: 'block' }}>
    <circle cx="170" cy="170" r="160" fill="none" stroke={ink} strokeWidth="3" />
    <circle cx="170" cy="170" r="112" fill="none" stroke={ink} strokeWidth="1.5" />
    {Array.from({ length: 90 }, (_, i) => { const a = (i * 4 - 90) * Math.PI / 180; return <line key={i} x1={170 + 122 * Math.cos(a)} y1={170 + 122 * Math.sin(a)} x2={170 + 144 * Math.cos(a)} y2={170 + 144 * Math.sin(a)} stroke={i < used ? ink : c.line} strokeWidth={i < used ? 5.5 : 3.5} /> })}
    <text x="170" y="202" textAnchor="middle" fontSize="104" fontFamily={F.x} fill={ink}>{Math.abs(shown)}</text>
    <text x="170" y="238" textAnchor="middle" fontSize="18" fontFamily={F.b} fill={ink}>{label}</text>
  </svg>;
}
/** Security-paper pattern behind the stamp. */
export function Guilloche() {
  const ink = useTheme().primary;
  return <svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 460, opacity: 0.12, pointerEvents: 'none' }}>
    {Array.from({ length: 24 }, (_, k) => <ellipse key={k} cx="195" cy="210" rx="260" ry="90" fill="none" stroke={ink} strokeWidth="0.6" transform={`rotate(${k * 7.5} 195 210)`} />)}
  </svg>;
}
