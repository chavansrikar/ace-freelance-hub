/* Campus Freelance Hub service worker.
   Conservative caching: app shell + static assets only.
   Never caches auth, Supabase, API, messaging, admin or other protected data. */
const CACHE = 'cfh-static-v1'
const SHELL = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(url)))).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting()
})

function isProtected(url) {
  const p = url.pathname.toLowerCase()
  return (
    p.startsWith('/app') || p.startsWith('/admin') || p.startsWith('/invite') ||
    p.includes('/messages') || p.includes('/proposal') || p.includes('/api/') ||
    p.includes('supabase') || p.includes('/auth') || p.includes('/storage')
  )
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)

  // Never touch cross-origin, auth or protected endpoints.
  if (url.origin !== self.location.origin || isProtected(url)) return

  // Navigation: network first, offline fallback. Do not store protected or dynamic pages.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(async () => (await caches.match('/offline.html')) || (await caches.match('/')) || Response.error()),
    )
    return
  }

  // Hashed build assets and icons: stale-while-revalidate.
  if (url.pathname.startsWith('/assets/') || /\.(png|svg|ico|woff2?|css|js)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const network = fetch(req).then((res) => {
          if (res.ok) caches.open(CACHE).then((cache) => cache.put(req, res.clone()))
          return res
        }).catch(() => cached)
        return cached || network
      }),
    )
  }
})
