// The service worker: keeps every file of this version of Keston Utilities on
// the device so every tool (including the PDF editor and its workers) runs
// completely offline. Paths resolve against registration scope so the same build
// works both at root (utilities.keston.co) and under /utilities/.
const NAME = __NAME__
const VERSION = __VERSION__
const FILES = __FILES__
const CACHE = `${NAME}-${VERSION}`

const scope = self.registration.scope
const resolved = FILES.map((f) => new URL(f, scope).href)
const indexUrl = new URL('./', scope).href
const own = new Set(resolved)

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(resolved.map((u) => new Request(u, { cache: 'reload' })))),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(`${NAME}-`) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => {
  if (event.data === 'update') self.skipWaiting()
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith(caches.open(CACHE).then((c) => c.match(indexUrl)).then((r) => r || fetch(req)))
    return
  }

  const key = url.origin + url.pathname
  if (own.has(key)) {
    event.respondWith(caches.open(CACHE).then((c) => c.match(key)).then((r) => r || fetch(req)))
  }
})
