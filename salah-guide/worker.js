// Relais Mawaqit : le navigateur appelle /api/..., le Worker interroge mawaqit.net.
// Aucune donnée n'est fabriquée : une erreur de la source est renvoyée telle quelle à l'application.
const SRC = 'https://mawaqit.net';
const json = (o, status = 200, age = 0) => new Response(JSON.stringify(o), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff', 'cache-control': age ? `public, max-age=${age}` : 'no-store' }
});

async function api(url, token) {
  if (url.pathname === '/api/adhan.mp3') { // relais d'une seule adresse fixe : le CDN n'autorise pas la lecture directe par l'application
    const r = await fetch('https://cdn.aladhan.com/audio/adhans/a8.mp3', { cf: { cacheTtl: 604800, cacheEverything: true } });
    return r.ok ? new Response(r.body, { headers: { 'content-type': 'audio/mpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=604800' } }) : json({ error: 'source' }, 502);
  }
  if (!token) return json({ error: 'token' }, 503); // secret MAWAQIT_TOKEN absent : l'application bascule sur OpenStreetMap
  const get = (path, ttl) => fetch(SRC + path, { headers: { accept: 'application/json', 'Api-Access-Token': token }, cf: { cacheTtl: ttl, cacheEverything: true } });
  if (url.pathname === '/api/mosques') {
    const q = new URLSearchParams(), p = url.searchParams;
    const word = (p.get('word') || '').trim().slice(0, 80), lat = parseFloat(p.get('lat')), lon = parseFloat(p.get('lon'));
    if (word) q.set('word', word);
    else if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) { q.set('lat', lat); q.set('lon', lon); }
    else return json({ error: 'bad_request' }, 400);
    const r = await get('/api/2.0/mosque/search?' + q, 600);
    if (!r.ok) return json({ error: 'source', status: r.status }, 502);
    return json(await r.json(), 200, 300);
  }
  const m = /^\/api\/mosque\/([a-z0-9-]{1,64})$/i.exec(url.pathname);
  if (m) {
    const r = await get(`/api/2.0/mosque/${m[1]}/prayer-times`, 1800);
    return r.ok ? json(await r.json(), 200, 900) : json({ error: 'source', status: r.status }, 502);
  }
  return json({ error: 'not_found' }, 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method !== 'GET') return json({ error: 'method' }, 405);
    if (env.LIMITE && !(await env.LIMITE.limit({ key: req.headers.get('cf-connecting-ip') || '' })).success) return json({ error: 'limit' }, 429); // protège le jeton Mawaqit
    try { return await api(url, env.MAWAQIT_TOKEN); } catch { return json({ error: 'source' }, 502); }
  }
};
