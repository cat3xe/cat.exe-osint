#!/bin/sh
# Publie sur https://salah-guide.pages.dev (Cloudflare Pages, fichiers intégrés au Worker).
# Demande CLOUDFLARE_ACCOUNT_ID et CLOUDFLARE_API_TOKEN (droit « Pages : modifier »).
set -e; cd "$(dirname "$0")"; node embarquer.mjs
npx --yes esbuild embarque.js --bundle --format=esm --outfile=.wrangler/_worker.js --log-level=error
curl -sS -X POST "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects/salah-guide/deployments" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" -F 'manifest={}' -F branch=main -F '_worker.js=@.wrangler/_worker.js;type=application/javascript'
