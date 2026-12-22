# Salah Guide

Apprends. Récite. Prie. Application web mobile (HTML, CSS, JS), sans compilation.

| Fichier | Rôle |
|---|---|
| `public/index.html` | Structure et styles |
| `public/app.js` | Toute la logique : état, contenu, horaires, audio, écrans, actions |
| `public/quran.js`, `public/adhan.js` | Texte du Coran, calcul astronomique |
| `public/sw.js` | Hors ligne et notifications |
| `public/_headers` | En-têtes de sécurité (CSP…) |
| `worker.js` | Relais Mawaqit, garde le jeton côté serveur |

- **Local** : `npx wrangler dev`, ou tout serveur statique sur `public/` (les horaires Mawaqit demandent le Worker).
- **Déployer** : `npx wrangler deploy`, ou `npx wrangler deploy -c wrangler.embarque.jsonc` si l'envoi séparé des fichiers est bloqué (utilisé pour la version en ligne). HTTPS est obligatoire pour la localisation, la boussole et les notifications.
- **Horaires Mawaqit** : l'API demande un jeton délivré par Mawaqit (support@mawaqit.net). `npx wrangler secret put MAWAQIT_TOKEN`. Sans jeton, la recherche utilise OpenStreetMap (vraies mosquées) : l'entrée est estimée à leur emplacement et l'utilisateur note la Jamaʿa.
- **Autre source d'horaires** : objet `SOURCE` dans `app.js`, méthodes `search`, `near`, `detail`.
- **Audio des invocations** : lu depuis hisnmuslim.com (extraits définis dans `HISN`, `app.js`). Pour le remplacer, ou pour ajouter le salâm : déposer les fichiers dans `public/audio/` et les déclarer dans `public/audio/index.json`, par exemple `{"takbir":"takbir.mp3"}`. Identifiants : takbir, istiftah, taawwudh, ruku, rafa, hamd, sujud, jalsa, tashahhud, ibrahim, refuge, salam, bismillah, wudu. Le Coran est lu depuis everyayah.com.

Le contenu religieux est à faire relire par une personne qualifiée avant une diffusion publique.
