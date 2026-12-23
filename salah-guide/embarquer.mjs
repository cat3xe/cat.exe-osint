// Génère embarque.js : le Worker avec les fichiers de public/ intégrés (déploiement sans envoi séparé des fichiers).
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
const R = import.meta.dirname, D = path.join(R, 'public'), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const F = {};
for (const f of fs.readdirSync(D, { recursive: true, withFileTypes: true })) {
  if (!f.isFile() || f.name[0] === '_' || f.name[0] === '.') continue;
  const p = path.join(f.parentPath, f.name), b = fs.readFileSync(p), type = T[path.extname(p)]; if (!type) throw Error('type inconnu : ' + p);
  F['/' + path.relative(D, p).split(path.sep).join('/')] = [type, createHash('sha256').update(b).digest('hex').slice(0, 20), b.toString('base64')];
}
F['/'] = F['/index.html'];
const H = Object.fromEntries(fs.readFileSync(path.join(D, '_headers'), 'utf8').split('\n').slice(1).filter(Boolean).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
fs.writeFileSync(path.join(R, 'embarque.js'), `import worker from './worker.js';
const F = new Map(Object.entries(${JSON.stringify(F)})), H = ${JSON.stringify(H)};
const ASSETS = { fetch(req) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('', { status: 405, headers: H });
  const f = F.get(new URL(req.url).pathname); if (!f) return new Response('Introuvable', { status: 404, headers: { ...H, 'content-type': 'text/plain; charset=utf-8' } });
  const tag = '"' + f[1] + '"', h = { ...H, 'content-type': f[0], etag: tag, 'cache-control': 'public, max-age=0, must-revalidate' };
  if ((req.headers.get('if-none-match') || '').includes(tag)) return new Response(null, { status: 304, headers: h });
  return new Response(req.method === 'HEAD' ? null : Uint8Array.from(atob(f[2]), c => c.charCodeAt(0)), { headers: h });
} };
export default { fetch: (req, env, ctx) => worker.fetch(req, { MAWAQIT_TOKEN: env.MAWAQIT_TOKEN, LIMITE: env.LIMITE, ASSETS }, ctx) };
`);
