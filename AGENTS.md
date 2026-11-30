# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Gemini, Cursor…) working in this repository.

## Projet

Appli web mobile d'inscription de bénévoles aux permanences du Café des enfants. Tout tient dans un seul fichier, `index.html` (HTML + CSS + JS vanilla). Pas de build, pas de dépendances, pas de tests, pas de linter. Interface et libellés en français. (Le README parle de `permanences.html` : c'est l'ancien nom, le fichier est `index.html`.)

## Lancer / déployer

- Ouvrir `index.html` dans un navigateur, ou `python3 -m http.server`.
- Déploiement : fichier statique, glissé sur Netlify Drop (ou tout hébergeur statique).
- Si Supabase est injoignable, l'appli passe seule en **mode démo** (`mockMode`, données factices via `seedMockData()` + bandeau orange). Pratique pour tester l'UI hors ligne ; les écritures ne sont alors pas persistées.

## Architecture

- Un seul `<script>` à la fin de `index.html` ; les identifiants Supabase (`SUPABASE_URL`, clé publishable) sont en haut. Sécurité = RLS ouverte par conception (voir README, schéma SQL des tables).
- Accès données : `sbGet/sbInsert/sbDelete` (fetch PostgREST) enveloppés par `crudInsert/crudDelete` qui court-circuitent en `mockMode`.
- Tables : `extra_shifts` (créneaux ajoutés à la main) et `signups` (`shift_id`, `prenom`, `premiere`, et `avec_enfant` — colonne utilisée par le code mais absente du SQL du README).
- **Les créneaux récurrents ne sont pas stockés** : `generateDefaultShifts()` les calcule à chaque chargement (mercredi matin, samedi matin, et vendredi « Café des (futur·es) bébés » à partir de `CAFE_BEBES_START`). Leur `id` est la date `YYYY-MM-DD`, qui sert de `shift_id` dans `signups`. `allShifts()` fusionne récurrents + `extra_shifts`.
- Règle de validation (`shiftStatus`) : validée = au moins 2 inscrits dont au moins 1 non-novice (`premiere` = « Je débute »). Deux novices seuls ne valident pas.
- Rendu : `renderApp()` reconstruit le DOM depuis l'objet `state` (filtres, `visibleCount` pour « Voir plus », affichage des passés).

## Conventions de code

- Tout le code est commenté en anglais : commentaires, JSDoc et titres de tests. Les identifiants sont en anglais aussi.
- Seuls restent en français l'interface (libellés, messages), les données métier (ex. `Mercredi matin`) et la documentation (`docs/`, `GLOSSARY.md`, `.scratch/`).

## Idées

Idée d'évolution ou travail hors périmètre : l'ajouter à `docs/ideas.md`, ne pas l'implémenter ni créer de ticket.

## README

@README.md