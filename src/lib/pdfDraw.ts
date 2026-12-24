import { isRtl } from './i18n.ts';
import { FLAGS } from './flags.ts';
import { pdfModel } from './pdf.ts';
import { pdfFromJpegs } from './pdfFile.ts';

const W = 1240, H = 1754, M = 80; // A4 at 150 dpi
// Archivo has no Cyrillic or Arabic: the Noto fonts take over for those letters.
const FAMILY = 'Archivo_500Medium, NotoSans_500Medium, NotoSansArabic_500Medium, sans-serif', BOLD = 'Archivo_700Bold, NotoSans_700Bold, NotoSansArabic_700Bold, sans-serif';
const COLS = [{ x: M, w: 260 }, { x: M + 270, w: 310 }, { x: M + 590, w: 210 }, { x: M + 810, w: 190 }, { x: W - M, w: 70 }]; // the last one is right-aligned

const flag = (c: string) => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image(); i.onload = () => ok(i); i.onerror = no;
  // An SVG needs its own size to be drawn on a canvas in every browser.
  i.src = 'data:image/svg+xml;base64,' + btoa(atob(FLAGS[c].split(',')[1]).replace('<svg ', '<svg width="640" height="480" '));
});

export async function makePdf(person: Parameters<typeof pdfModel>[0], today: number) {
  const m = pdfModel(person, today), all = [...m.head, ...m.columns, ...m.pages.flat().flatMap(r => r.cells), m.note].join('');
  await Promise.all([FAMILY, BOLD].flatMap(f => f.split(', ').slice(0, -1).map(name => document.fonts.load(`24px ${name}`, all))));
  const flags = new Map(await Promise.all([...new Set(m.pages.flat().map(r => r.c))].map(async c => [c, await flag(c)] as const)));
  const pages = m.pages.map((rows, n) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = canvas.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
    // Arabic: the whole page is mirrored, text runs from the right.
    const rtl = isRtl(), at = (x: number, w = 0) => (rtl ? W - x - w : x);
    const write = (text: string, x: number, y: number, size: number, o: { bold?: boolean; max?: number; color?: string; right?: boolean } = {}) => {
      g.font = `${size}px ${o.bold ? BOLD : FAMILY}`; g.fillStyle = o.color ?? '#26101a'; g.textAlign = !!o.right !== rtl ? 'right' : 'left'; g.direction = rtl && !/^[\d /]+$/.test(text) ? 'rtl' : 'ltr';
      let s = text;
      if (o.max) while (s.length > 1 && g.measureText(s === text ? s : s + '…').width > o.max) s = s.slice(0, -1);
      g.fillText(s === text ? s : s + '…', at(x), y);
    };
    const [title, name, prepared, count, period] = m.head;
    write(title, M, 130, 48, { bold: true, color: '#6d1431' }); write(name, M, 180, 28, { max: W - 2 * M }); write(prepared, M, 220, 24);
    write(count, M, 310, 40, { bold: true }); write(period, M, 352, 24);
    m.columns.forEach((c, i) => write(c, COLS[i].x, 430, 22, { bold: true, right: i === 4 }));
    g.fillStyle = '#6d1431'; g.fillRect(M, 444, W - 2 * M, 3);
    rows.forEach((r, k) => {
      const y = 492 + k * 46;
      g.drawImage(flags.get(r.c)!, at(M, 36), y - 24, 36, 27);
      r.cells.forEach((cell, i) => write(cell, i ? COLS[i].x : M + 48, y, 23, { max: i ? COLS[i].w : COLS[0].w - 48, right: i === 4 }));
      g.fillStyle = '#d9c3cb'; g.fillRect(M, y + 16, W - 2 * M, 1);
    });
    if (!rows.length) write(m.empty, M, 492, 24);
    write(m.note, M, H - 80, 19, { max: W - 2 * M - 80, color: '#6b4a55' });
    write(`${n + 1} / ${m.pages.length}`, W - M, H - 80, 19, { right: true, color: '#6b4a55' });
    return Uint8Array.from(atob(canvas.toDataURL('image/jpeg', 0.92).split(',')[1]), ch => ch.charCodeAt(0));
  });
  return new Blob([pdfFromJpegs(pages, W, H)], { type: 'application/pdf' });
}
