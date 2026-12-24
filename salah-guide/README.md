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
- **Déployer** : `./publier.sh` (Cloudflare Pages, https://salah-guide.pages.dev). `redirection.js` renvoie l’ancienne adresse vers la nouvelle. HTTPS est obligatoire pour la localisation, la boussole et les notifications.
- **Horaires Mawaqit** : l'API demande un jeton délivré par Mawaqit (support@mawaqit.net). `npx wrangler secret put MAWAQIT_TOKEN`. Sans jeton, la recherche réunit OpenStreetMap et `public/mosquees.json` (Overture Maps, version 2026-12-16, France et voisins ; `outils/mosquees_*.py` pour la refaire) ; une mosquée absente s'ajoute à la main : l'entrée est estimée à leur emplacement et l'utilisateur note la Jamaʿa.
- **Autre source d'horaires** : objet `SOURCE` dans `app.js`, méthodes `search`, `near`, `detail`.
- **Audio des invocations** : lu depuis hisnmuslim.com (extraits définis dans `HISN`, `app.js`). Pour le remplacer, ou pour ajouter le salâm : déposer les fichiers dans `public/audio/` et les déclarer dans `public/audio/index.json`, par exemple `{"takbir":"takbir.mp3"}`. Identifiants : takbir, istiftah, taawwudh, ruku, rafa, hamd, sujud, jalsa, tashahhud, ibrahim, refuge, salam, bismillah, wudu. Le Coran est lu depuis everyayah.com.

Le contenu religieux est à faire relire par une personne qualifiée avant une diffusion publique.
- **Personnage 3D** : `blender/` (`pip install bpy pillow`, Python 3.13). `perso.py` contient le modèle unique et les ablutions, `anim.py` les positions de la prière et les mouvements, `planche.py` assemble les images dans `public/img/`.
- **Appel à la prière** : textes et variantes par école dans `CALL`, `adhanOf` et `iqamaOf` (`app.js`), enregistrement relayé par `worker.js` depuis cdn.aladhan.com.
