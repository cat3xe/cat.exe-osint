#!/usr/bin/env bash
# Déploie Crochet sur Cloudflare Workers (sert crochet.html en un seul Worker).
# Requiert : CLOUDFLARE_ACCOUNT_ID et CLOUDFLARE_API_TOKEN (jeton avec droit Workers Scripts:Edit).
set -euo pipefail
cd "$(dirname "$0")/.."
A="${CLOUDFLARE_ACCOUNT_ID:?définis CLOUDFLARE_ACCOUNT_ID}"
T="${CLOUDFLARE_API_TOKEN:?définis CLOUDFLARE_API_TOKEN}"
python3 scripts/build.py
python3 - <<PY
import base64
b=base64.b64encode(open("crochet.html","rb").read()).decode()
open("worker.js","w").write(
 'const B64="%s";\n'
 'const OCTETS=Uint8Array.from(atob(B64),c=>c.charCodeAt(0));\n'
 'addEventListener("fetch",e=>e.respondWith(new Response(OCTETS,'
 '{headers:{"content-type":"text/html; charset=utf-8","cache-control":"public, max-age=300"}})));\n' % b)
PY
curl -sf -X PUT "https://api.cloudflare.com/client/v4/accounts/$A/workers/scripts/crochet" \
  -H "Authorization: Bearer $T" -H "Content-Type: application/javascript" --data-binary @worker.js >/dev/null
curl -sf -X POST "https://api.cloudflare.com/client/v4/accounts/$A/workers/scripts/crochet/subdomain" \
  -H "Authorization: Bearer $T" -H "Content-Type: application/json" --data '{"enabled":true,"previews_enabled":false}' >/dev/null
rm -f worker.js
echo "Déployé → https://crochet.<ton-sous-domaine>.workers.dev"
