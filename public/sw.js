/* KoreaGo service worker: keeps the app working offline after a visit. */
const CACHE = 'koreago-v1'
const SHELL = './'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()))
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  // Pages: try the network first so a new release shows up at once, and fall back to the saved app offline.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request)
      .then((response) => {
        if (response.ok) caches.open(CACHE).then((cache) => cache.put(SHELL, response.clone()))
        return response
      })
      .catch(() => caches.match(SHELL)))
    return
  }

  // Scripts, styles, fonts and images: answer from the cache, and refresh it in the background.
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(request)
    const fresh = fetch(request).then((response) => {
      if (response.ok) cache.put(request, response.clone())
      return response
    })
    if (cached) {
      event.waitUntil(fresh.catch(() => {}))
      return cached
    }
    return fresh
  }))
})
