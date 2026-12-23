# Café Hugo, nouveau site (maquette)

Site statique : 5 pages HTML, `css/`, `js/`, `img/`, `fonts/`. Déployé par Cloudflare (`wrangler.jsonc`).

## Brancher les réservations sur Google Sheets
1. Créer un Google Sheets, puis Extensions, Apps Script, et coller `outils/google-sheets/Code.gs`.
2. Déployer en application Web : exécuter en tant que « Moi », accès « Tout le monde ».
3. Coller l'adresse qui finit par `/exec` dans `js/config.js` (`sheetsUrl`).

## Passer de la maquette au site officiel (après accord du café)
1. Faire valider téléphone, adresse, horaires, carte et prix.
2. `js/config.js` : `maquette: false`.
3. Retirer `<meta name="robots" content="noindex">` des 5 pages et `X-Robots-Tag` dans `_headers`.
4. Retirer les mentions « maquette » (bandeau et pied de page), ajouter les mentions légales.

Après une modification de `css/` ou `js/`, augmenter `?v=` dans les pages HTML.

Photo de la place : Benjamin Smith, Wikimedia Commons, CC BY-SA 4.0. Garder le crédit.
Polices : Oswald et Montserrat, licence SIL OFL.

Vue 3D et plan (`img/quartier-3d*.webp`, `img/plan.webp`) : calculés avec `outils/vue-3d` d’après OpenStreetMap (licence ODbL, garder le crédit).
