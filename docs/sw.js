// Increment when changing toolchain files. Keep caches separate from other Pages projects.
const prefix = 'beiyang:' + self.registration.scope + ':'
const cacheName = prefix + 'v0.4.1'
const shell = [
  './',
  'index.html',
  'style.css',
  'lessons.js',
  'bank.js',
  'store.js',
  'practice.js',
  'judge.js',
  'app.js',
  ...['codemirror.css', 'codemirror.js', 'clike.js', 'closebrackets.js', 'matchbrackets.js'].map(
    (f) => 'vendor/codemirror/' + f,
  ),
]
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      await cache.addAll(shell)
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== cacheName) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return
  const path = req.url.slice(self.registration.scope.length)
  const binary = /^clang-\d+-\d+\.bin$/.test(path)
  if (!binary && !['compiler.js', 'jscpp.js', '', ...shell].includes(path)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      const saved = await cache.match(req)
      if (saved && binary) return saved
      try {
        const res = await fetch(req)
        if (res.ok && res.status === 200 && !res.redirected) {
          try {
            await cache.put(req, res.clone())
          } catch {}
        }
        return res
      } catch (error) {
        if (saved) return saved
        throw error
      }
    })(),
  )
})
