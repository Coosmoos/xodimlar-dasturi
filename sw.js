// Sahifa har ochilganda serverdan eng yangisi olinadi, internet bo'lmasa oxirgi nusxa ko'rsatiladi.
// Odam rasmlari (odam/*.webp) o'zgarmaydi, shuning uchun qurilmada saqlanadi.
const OMBOR = 'xodimlar-2';
let yangilanish = false;
self.addEventListener('install', () => { yangilanish = !!self.registration.active; self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== OMBOR) await caches.delete(k);
  await self.clients.claim();
  // Eski sahifa ochiq turgan bo'lsa, bir marta yangilanadi
  if (yangilanish) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(async r => { if (r.ok) (await caches.open(OMBOR)).put('./', r.clone()); return r; }).catch(async () => (await caches.match('./')) || Response.error()));
  } else if (/\/odam\/.*\.webp$/.test(u.pathname)) {
    e.respondWith(caches.match(e.request).then(q => q || fetch(e.request).then(async r => { if (r.ok) (await caches.open(OMBOR)).put(e.request, r.clone()); return r; })));
  }
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('./')));
});
