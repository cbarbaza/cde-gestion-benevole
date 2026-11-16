# Map : refonte maintenable de l'appli Permanences

Label: wayfinder:map

## Destination

**Atteinte** : voir [`spec.md`](spec.md).

Une **spec d'architecture cible + plan de migration en tickets prêts à implémenter** (`spec.md` dans ce dossier) pour porter `index.html` (vanilla, mono-fichier) vers une base maintenable découpée en composants, **à fonctionnalité strictement constante**, et structurée pour pouvoir accueillir plus tard d'autres pages sans refonte. Pas de code ni de migration dans cet effort.

## Notes

- Domaine : appli d'inscription de bénévoles aux permanences du Café des enfants. Voir `AGENTS.md` (règles métier : récurrents calculés non stockés, `shiftStatus`, mode démo).
- Décisions de cadrage déjà prises avec le dev (sans ticket) :
  - Vue 3 (`<script setup>`) + Vite + `vue-router`, TypeScript strict, pas de Pinia (composables `useShifts()` / `useAuth()` si besoin plus tard).
  - Accès données via `@supabase/supabase-js` derrière un module repository unique (implémentation Supabase + implémentation locale), à la place des `if (mockMode)` éparpillés.
  - CSS existant redécoupé en `<style scoped>` par composant + variables globales ; pas de Tailwind ni lib de composants. Doit être utilisable sur téléphone (web mobile), pas besoin d'être fignolé.
  - Iso-fonctionnel d'abord ; évolutions futures NON planifiées, seulement rendues possibles.
  - Déploiement statique (Netlify drag-and-drop de `dist/`), migration possible vers GitHub Pages à terme (voir Decisions so far : routage en hash).
  - Besoin explicite : pouvoir tester en local **sans Supabase**, avec une petite base « transposable » vers Supabase.
- Le dev ne connaît pas Vue (connaît Angular) : prévoir une séance d'apprentissage (`/teach`) à la fin, sur les bases de Vue vues dans la spec ; expliquer brièvement les concepts Vue par analogie Angular.
- Style : interface et libellés en français ; ponytail (le plus simple qui marche).
- Tracker : markdown local, voir `docs/agents/issue-tracker.md`.

## Decisions so far

<!-- une ligne par ticket résolu -->

- [Options de base locale](issues/01-options-base-locale.md) : seul Supabase CLI local (Docker) garde le code identique ; PGlite exige une 2e implémentation d'accès, SQLite écartée, mémoire = mode démo actuel. Reco : CLI local, mémoire en repli.
- [Choix de la base locale et forme du repository](issues/02-choix-base-locale.md) : Supabase CLI local + migrations versionnées (avec `avec_enfant`) ; bascule par variables Vite ; mode démo supprimé (erreur explicite à la place) ; un seul `shiftsRepo.ts` sans interface.
- [Hébergement cible et mode de routage](issues/03-hebergement-et-routage.md) : routage en hash + `base: './'` pour la compatibilité multi-hébergeurs de base (Netlify/GitHub Pages sans config) ; déploiement par drag-and-drop de `dist/`, pas de CI.
- [Découpage en composants et arborescence](issues/04-decoupage-composants.md) : `src/{router,views,components,composables,domain,api,styles}`, une route `/`, `useShifts()` possède les données, domaine pur testable, identifiants anglais/UI française, CSS scoped à l'identique ; extension = route + vue + nav.
- [Stratégie de tests et preuve de parité](issues/05-tests-et-parite.md) : Vitest sur le domaine + golden JSON du générateur (scripts dans `docs/tools/`), recette manuelle `docs/recette.md`, ESLint + Prettier + `.editorconfig`, Makefile racine, pas de CI ; committer `index.html` avant migration.

## Not yet specified

<!-- vide : la destination (`spec.md`) est rédigée -->

## Out of scope

- Page « procédure publique » pour les bénévoles (contenu, éditabilité) : évolution future non spécifiée.
- Page privée + Supabase Auth (compte unique), et toute évolution de la RLS/suppressions associée : trop flou, hors destination.
- Menu à onglets fonctionnel : seule l'ossature qui permettra de l'ajouter est dans le périmètre.
- Idée future (ouvertures périodiques configurables en zone privée) : voir `docs/ideas.md`. La spec garde seulement le générateur piloté par une liste de récurrences en donnée.
