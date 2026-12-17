const prefix = 'takka2-journey-' + self.registration.scope + '-';
const cacheName = prefix + '__VERSION__';
const coreUrls = __CORE_FILES__.map(file => new URL(file, self.registration.scope).href);
const optionalUrls = new Set(__OPTIONAL_FILES__.map(file => new URL(file, self.registration.scope).href));
const allKnown = new Set([...coreUrls, ...optionalUrls]);
const entry = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(coreUrls.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function serveWithRange(request, response) {
  const range = request.headers.get('range');
  if (!range) return response;
  const match = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!match) return response;
  const bytes = await response.arrayBuffer();
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), bytes.byteLength - 1) : bytes.byteLength - 1;
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + bytes.byteLength } });
  return new Response(bytes.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': 'bytes ' + start + '-' + end + '/' + bytes.byteLength,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const isEntry = request.mode === 'navigate' && (url.origin + url.pathname === self.registration.scope || url.origin + url.pathname === entry);
  if (!isEntry && !allKnown.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    let response = await cache.match(isEntry ? entry : request.url);
    if (!response) {
      response = await fetch(request);
      if (response.ok && optionalUrls.has(request.url)) {
        await cache.put(request.url, response.clone());
      }
    }
    return serveWithRange(request, response);
  })());
});
