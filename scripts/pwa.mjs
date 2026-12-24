// Run after the export: writes the service worker (offline copy) and the page GitHub Pages serves for deep links.
import { createHash } from 'node:crypto';
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const BASE = '/rolling90/';
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? walk(`${d}/${f.name}`) : [`${d}/${f.name}`]));
const files = walk('dist').filter(f => !/\/(sw\.js|404\.html|metadata\.json)$/.test(f)).sort();
const hash = createHash('sha256'); for (const f of files) hash.update(f).update(readFileSync(f));
const cache = 'rolling90-' + hash.digest('hex').slice(0, 12);
const urls = files.map(f => BASE + encodeURI(f.slice(5)));

writeFileSync('dist/sw.js', `const CACHE = '${cache}', FILES = ${JSON.stringify(urls)};
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('rolling90-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting() });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith('${BASE}')) return;
  const key = e.request.mode === 'navigate' ? '${BASE}index.html' : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fetch(e.request)));
});
`);
copyFileSync('dist/index.html', 'dist/404.html');
console.log(`${cache}: ${urls.length} files available offline`);
