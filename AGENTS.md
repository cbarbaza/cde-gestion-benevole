# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Gemini, Cursor…) working in this repository.

## Projet

Appli web mobile d'inscription de bénévoles aux permanences du Café des enfants. Vue 3 (`<script setup>`) + Vite + TypeScript strict + `vue-router` (hash) + `@supabase/supabase-js`. Pas de Pinia, pas de Tailwind ni de lib de composants. Interface et libellés en français. L'ancienne version mono-fichier (`index.html` vanilla) est conservée dans `docs/legacy/` : c'est la référence de la recette, ne pas l'ouvrir telle quelle (elle écrit dans la base de production).

## Lancer / déployer

- Local : voir le README (Docker + `make db-start`, `.env.local`, `make dev`). Commandes dans le `Makefile` ; `make check` = lint + format + typecheck + tests.
- Déploiement : `make build` (lit `.env.production`, non commité : voir `.env.example`), puis dépôt de `dist/` sur Netlify. Pas de CI.
- Jamais de commande Supabase CLI sur la production (`--remote`, `link`, `db push`) depuis un poste ou un agent ; seul le workflow manuel `deploy-prod` (GitHub Actions) migre la prod. `make db-reset` ne vise que la base locale.
- Si Supabase est injoignable, la liste est remplacée par un message d'erreur (le mode démo de l'ancienne version a été supprimé).

## Architecture

- `src/domain/` : règles métier en TypeScript pur (types, dates, `shifts.ts`). « Aujourd'hui » est toujours un paramètre. Seul dossier testé (Vitest, tests colocalisés `*.test.ts`).
- `src/api/` : `supabase.ts` (client) et `shiftsRepo.ts`, **seul module qui connaît les colonnes** (`prenom`→`firstName`, `premiere`→`isNovice`, `avec_enfant`→`withChild`).
- `src/composables/useShifts.ts` : état partagé au niveau du module, seul appelant de `shiftsRepo`. Les écritures laissent remonter les erreurs ; les composants affichent `alert`/`confirm`.
- `src/views/PermanencesView.vue` (page unique, route `/`) : filtres, « Voir plus », anciennes permanences. `src/components/` : composants d'affichage, CSS `scoped` ; variables et conteneur 520 px dans `src/styles/global.css`.
- Ajouter une page = une route + une vue (+ un `<nav>` dans `App.vue` à ce moment-là).
- Schéma dans `supabase/migrations/`, aligné sur la prod. Sécurité = RLS ouverte par conception (aucune clé `secret`/`service_role` dans le repo).
- Tables : `extra_shifts` (permanences ajoutées à la main) et `signups` (`shift_id`, `prenom`, `premiere`, `avec_enfant`).
- **Les permanences récurrentes ne sont pas stockées** : `generateDefaultShifts()` les calcule à chaque chargement à partir de `RECURRENCES` (mercredi après-midi, samedi matin, vendredi « Café des (futur·es) bébés » dès `2026-10-23`). Leur `id` est la date `YYYY-MM-DD`, qui sert de `shift_id` dans `signups`. Une permanence ajoutée à la main a un `id` `date-xxxxxxxx` : deux cartes le même jour ont donc des inscrits séparés.
- Règle de validation (`shiftStatus`) : validée = au moins 2 inscrits dont au moins 1 confirmé·e (non novice, `premiere` = « Je débute »). Deux novices seuls ne valident pas.

## Conventions de code

- Tout le code est commenté en anglais : commentaires, JSDoc et titres de tests. Les identifiants sont en anglais aussi.
- Seuls restent en français l'interface (libellés, messages), les données métier (ex. `Samedi matin`) et la documentation (`docs/`, `GLOSSARY.md`, `.scratch/`).

## Idées

Idée d'évolution ou travail hors périmètre : l'ajouter à `docs/ideas.md`, ne pas l'implémenter ni créer de ticket. Les bugs repérés y ont une section dédiée.

## README

@README.md
