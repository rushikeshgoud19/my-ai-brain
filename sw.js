// Makes the page an app: opens at once from the phone's own copy, also without internet, and fetches a newer one behind it.
// Only the locked page and its icon are kept, never the password or anything readable.
const BOX = 'my-ai-brain-1', PAGE = './';
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll([PAGE, 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const page = e.request.mode === 'navigate', key = page ? PAGE : e.request, box = await caches.open(BOX), old = await box.match(key);
    const fresh = fetch(page ? new Request(PAGE, { cache: 'no-cache' }) : e.request).then(async r => {
      if (r.ok) { await box.put(key, r.clone()); if (page && old && old.headers.get('etag') !== r.headers.get('etag')) for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage('new'); }
      return r;
    });
    if (old) { e.waitUntil(fresh.catch(() => { })); return old; }
    return fresh;
  })());
});
