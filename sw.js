/* Service worker: berkas statis dilayani dari cache lalu disegarkan di latar belakang (aplikasi terbuka instan). API tidak pernah di-cache di sini. */
const V = 'siap-dten-v6';
const ASET = ['./', 'index.html', 'css/style.css', 'js/config.js', 'js/api.js', 'js/ui.js', 'js/app.js', 'js/v-guru.js', 'js/v-admin.js', 'js/v-stok.js', 'js/v-lap.js', 'assets/logo-sekolah.png', 'assets/logo-bintan.png', 'assets/login-scene.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(ASET)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
