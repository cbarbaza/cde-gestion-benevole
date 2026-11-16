# Hébergement cible et mode de routage

Type: grilling
Status: resolved
Blocked by:

## Question

Netlify aujourd'hui, GitHub Pages peut-être demain : quel mode de routage `vue-router` (history + `_redirects`/`404.html`, ou hash) et quelle `base` Vite garantissent que l'appli fonctionne sur les deux sans changement de code ? Les URL propres valent-elles le bricolage de fallback SPA sur GitHub Pages ? Le lien « Copier le lien » et les liens déjà partagés aux bénévoles doivent continuer à marcher.

- **Routage en hash** : `createWebHashHistory()` (`/#/`, `/#/procedure`…). **Pourquoi : compatibilité multi-hébergeurs de base** (Netlify, GitHub Pages, tout statique) sans `_redirects`, sans `404.html` de contournement ni réglage serveur. Coût accepté : URL moins jolies ; l'URL racine actuelle reste inchangée (le hash n'apparaît qu'au changement d'onglet).
- **Base Vite** : `base: './'` ; un seul build fonctionne à la racine d'un domaine comme dans un sous-dossier (`user.github.io/repo/`).
- **Déploiement** : drag-and-drop de `dist/` sur Netlify, pas de CI. `dist/` reste ignoré par git ; `npm run build` devient une étape de mise à jour. GitHub Pages + action GitHub hors périmètre jusqu'à migration.
- Aucun lien profond existant à préserver (appli sans route aujourd'hui) ; « Copier le lien » continue de copier `location.href`.
