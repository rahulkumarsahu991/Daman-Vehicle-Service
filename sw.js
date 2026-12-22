/* Daman Vehicle Service — offline support for the staff app and the admin panel.
   Pages, styles and scripts come from the network when online (so updates show
   at once) and from this cache when offline. Google Sheet calls are never cached. */
const CACHE = 'daman-app-v12';
// only the staff app is stored up front; Admin Panel pages are kept only after the admin opens them
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './css/style.css', './js/app.js', './js/config.js',
  './assets/brand-logo.png', './assets/app-favicon.png', './assets/workshop-pattern.svg',
  './assets/app-192.png', './assets/app-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => null)))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const offline = () => new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
const keep = (req, res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    e.respondWith(
      fetch(req).then(res => keep(req, res)).catch(() =>
        caches.match(req, { ignoreSearch: true }).then(hit => {
          if (hit) return hit;
          if (req.mode === 'navigate') return caches.match(url.pathname.includes('/admin/') ? './admin/index.html' : './index.html').then(r => r || offline());
          return offline();
        }))
    );
    return;
  }

  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => keep(req, res)).catch(offline)));
  }
});
