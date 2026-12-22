# Salah Guide

Apprends. Récite. Prie. Application web mobile (HTML, CSS, JS dans `public/index.html`), sans compilation.

- **Local** : `npx wrangler dev`, ou tout serveur statique sur `public/` (les horaires Mawaqit demandent le Worker).
- **Déployer** : `npx wrangler deploy`. HTTPS est obligatoire pour la localisation, la boussole et les notifications.
- **Horaires Mawaqit** : l'API demande un jeton délivré par Mawaqit (support@mawaqit.net). `npx wrangler secret put MAWAQIT_TOKEN`. Sans jeton, la recherche utilise OpenStreetMap (mosquées sans horaires) et l'utilisateur peut saisir ceux du jour.
- **Autre source d'horaires** : objet `SOURCE` dans `index.html`, méthodes `search`, `near`, `detail`.
- **Audio des invocations** : déposer les fichiers dans `public/audio/` et les déclarer dans `public/audio/index.json`, par exemple `{"takbir":"takbir.mp3"}`. Identifiants : takbir, istiftah, taawwudh, ruku, rafa, hamd, sujud, jalsa, tashahhud, ibrahim, refuge, salam, bismillah, wudu. Le Coran est lu depuis everyayah.com.

Le contenu religieux est à faire relire par une personne qualifiée avant une diffusion publique.
