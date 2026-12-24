import i18next from 'i18next';
import { LANGS, PLURALS, TEXT } from './strings.ts';
import type { Lang } from './strings.ts';

export { LANG_NAMES, LANGS } from './strings.ts';
export type { Lang };
const CATEGORIES: Record<Lang, string[]> = { en: ['one', 'other'], tr: ['one', 'other'], ru: ['one', 'few', 'many'], uk: ['one', 'few', 'many'], es: ['one', 'other'], 'pt-BR': ['one', 'other'], ar: ['zero', 'one', 'two', 'few', 'many', 'other'] };
const resources = Object.fromEntries(LANGS.map((lang, i) => {
  const table: Record<string, string> = Object.fromEntries(Object.entries(TEXT).map(([k, v]) => [k, v[i]]));
  for (const [key, forms] of Object.entries(PLURALS)) {
    CATEGORIES[lang].forEach((cat, n) => { table[`${key}_${cat}`] = forms[lang][n] });
    // "other" (and "many" in Spanish and Portuguese) must exist too.
    table[`${key}_other`] ??= forms[lang].at(-1)!; table[`${key}_many`] ??= forms[lang].at(-1)!;
  }
  return [lang, { translation: table }];
}));
void i18next.init({ lng: 'en', fallbackLng: 'en', resources, keySeparator: false, initAsync: false, interpolation: { escapeValue: false } });

export const tr = (key: string, o?: Record<string, unknown>) => String(i18next.t(key, o ?? {}));
export const days = (n: number) => tr('days', { count: n });
export const language = () => i18next.language as Lang;
export const isRtl = () => language() === 'ar';
export const setLanguage = (lang: Lang) => { void i18next.changeLanguage(lang) };
/** The app's language for a device language tag such as "pt-PT" or "uk-UA". */
export const pickLanguage = (tag: string): Lang => LANGS.find(l => l.split('-')[0] === tag.toLowerCase().split('-')[0]) ?? 'en';

// Arabic keeps Western digits, like the large counters.
const locale = () => ({ en: 'en-GB', tr: 'tr-TR', ru: 'ru-RU', uk: 'uk-UA', es: 'es-ES', 'pt-BR': 'pt-BR', ar: 'ar-u-nu-latn' })[language()];
const at = (d: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale(), { ...o, timeZone: 'UTC' }).format(d * 864e5);
export const date = (d: number) => at(d, { day: 'numeric', month: 'short', year: 'numeric' });
export const longDay = (d: number) => at(d, { weekday: 'long', day: 'numeric', month: 'long' });
export const monthYear = (d: number) => at(d, { month: 'long', year: 'numeric' });
/** Monday first. Day 4 (5 January 1970) was a Monday. */
export const weekdays = () => Array.from({ length: 7 }, (_, i) => at(4 + i, { weekday: isRtl() ? 'narrow' : 'short' }));

// Trips store the English country name; only what is shown is translated.
const CODES: Record<string, string> = Object.fromEntries('Austria:AT,Belgium:BE,Bulgaria:BG,Croatia:HR,Czechia:CZ,Denmark:DK,Estonia:EE,Finland:FI,France:FR,Germany:DE,Greece:GR,Hungary:HU,Iceland:IS,Italy:IT,Latvia:LV,Liechtenstein:LI,Lithuania:LT,Luxembourg:LU,Malta:MT,Netherlands:NL,Norway:NO,Poland:PL,Portugal:PT,Romania:RO,Slovakia:SK,Slovenia:SI,Spain:ES,Sweden:SE,Switzerland:CH'.split(',').map(x => x.split(':')));
export const countryName = (c: string) => (language() === 'en' ? c : new Intl.DisplayNames(locale(), { type: 'region' }).of(CODES[c]) ?? c);
export const personName = (name: string) => (name === 'Me' ? tr('me') : name);
/** core.ts and state.ts speak English: find the same sentence in the current language. */
export const message = (english: string) => { const key = Object.keys(TEXT).find(k => TEXT[k][0] === english); return key ? tr(key) : english };
