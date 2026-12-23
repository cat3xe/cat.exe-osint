// Ancienne adresse workers.dev : renvoie vers salah-guide.pages.dev et retire l'ancien mode hors ligne des téléphones.
const N = 'https://salah-guide.pages.dev';
const SW = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.map(x => caches.delete(x)))).then(() => self.registration.unregister()).then(() => self.clients.matchAll({ type: 'window' })).then(l => l.forEach(c => c.navigate('${N}/')))));`;
export default { fetch(req) {
  const u = new URL(req.url);
  if (u.pathname === '/sw.js') return new Response(SW, { headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' } });
  return new Response(null, { status: 302, headers: { location: N + u.pathname + u.search, 'cache-control': 'no-store' } });
} };
