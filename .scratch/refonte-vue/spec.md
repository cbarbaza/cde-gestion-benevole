# Spec : refonte maintenable de l'appli Permanences

Destination de la carte `map.md`. Chaque décision est détaillée dans son ticket (`issues/`) ; cette spec les assemble et fixe l'ordre de réalisation. Vocabulaire : `GLOSSARY.md`.

## Objectif et périmètre

Porter `index.html` (HTML + CSS + JS vanilla, 701 lignes) vers Vue 3 + Vite + TypeScript, découpé en composants, **à fonctionnalité constante**, avec une ossature qui accepte de nouvelles pages plus tard.

- **Écarts assumés** : mode démo supprimé (message d'erreur explicite à la place) ; XSS stocké sur `shift.label` corrigé par l'échappement de Vue.
- **Hors périmètre** : voir `docs/ideas.md` (page procédure, zone privée / Supabase Auth, menu à onglets, ouvertures périodiques configurables).

## Stack

Vue 3 (`<script setup>`) + Vite + `vue-router` + TypeScript strict + `@supabase/supabase-js`. Pas de Pinia, pas de Tailwind ni lib de composants. Généré avec `npm create vue@latest` (TS, Router, Vitest, ESLint, Prettier). [Ticket Découpage]

## Arborescence

```
src/
  main.ts   App.vue            (RouterView + pied de page, conteneur 520px)
  router/index.ts              (hash history ; une route "/" → PermanencesView)
  views/PermanencesView.vue    (point d'extension : une page = un fichier)
  components/  AppHeader, Legend, FilterBar, ShiftList, ShiftCard,
               SignupChip, SignupForm, AddShiftForm
  composables/useShifts.ts
  domain/      types.ts, dates.ts, shifts.ts          (TS pur, sans Vue)
  api/         supabase.ts, shiftsRepo.ts
  styles/global.css
supabase/migrations/           (schéma versionné)
docs/tools/  docs/recette.md  docs/legacy/index.html
Makefile  .editorconfig  .env.example  .env.production
```

Pas de composant de navigation tant qu'une 2e page n'existe pas : l'ajouter = une route + une vue + un `<nav>` dans `App.vue`.

## Domaine (`domain/`)

- Types : `Shift {id, date, label, auto}`, `Signup {id, firstName, isNovice, withChild}`, `ShiftStatus {count, hasNovice, hasConfirmed, isValidated, needsBinome}`.
- `generateDefaultShifts(today, minFutureCount, recurrences)` : mêmes règles qu'aujourd'hui (fenêtre passée de 60 jours excluant aujourd'hui ; futur incluant aujourd'hui, généré jusqu'à `minFutureCount`). Les récurrences sont **une donnée** `{weekday, label, startDate?}` (mercredi matin, samedi matin, vendredi « Café des (futur·es) bébés » dès `2026-10-23`), à la place de 3 `if` dupliqués. L'`id` d'une récurrente reste la date `YYYY-MM-DD` (clé de `signups.shift_id`).
- `mergeShifts` (récurrentes + ajoutées, tri par date, passé masqué selon `showPast`), `shiftStatus` (validée = ≥ 2 inscrits dont ≥ 1 confirmé·e), `matchesFilters` (ET de valide / nonvalide / novice).
- « Aujourd'hui » est un paramètre, jamais lu en interne. `dates.ts` : `toKey`, `formatDate`, `monthLabel`.

## Données

- `shiftsRepo.ts` : seul module important `supabase-js`. List/add/delete pour `extra_shifts` et `signups`. Fait le mapping `prenom→firstName`, `premiere→isNovice`, `avec_enfant→withChild`, `shift_id→shiftId`. Pas d'interface abstraite. [Ticket Choix de la base locale]
- Base locale : Supabase CLI (Docker), API `127.0.0.1:54321`. Schéma dans `supabase/migrations/`, aligné sur la prod (avec `avec_enfant`) ; le SQL du README est remplacé par un renvoi.
- Bascule local/prod : `VITE_SUPABASE_URL` / `VITE_SUPABASE_KEY`. `.env.local` non commité, `.env.production` commité (URL + clé publishable), `.env.example`. Aucune clé `secret`/`service_role` dans le repo. RLS ouverte voulue, inchangée.

## État et composants

- `useShifts()` (état au niveau du module) : données, `loading`/`error`, `addShift`, `addSignup`, `removeSignup` ; seul appelant de `shiftsRepo`.
- `PermanencesView` : `filters`, `showFilters`, `showPast`, `visibleCount` (34 ; +5 par « Voir plus » ; remis à 34 au changement de filtre ou de « anciennes »), `openAddForm`. `ShiftList` : `openSignupFor` (un seul formulaire ouvert). Enfants : props + événements.
- Badge de `ShiftCard` : texte et classe (ok/warn/danger) calculés depuis `ShiftStatus`. `alert`/`confirm` natifs conservés. En cas d'échec de chargement : message d'erreur à la place de la liste.

## Routage, CSS, déploiement

- `createWebHashHistory()` et `base: './'` : un seul build valable sur tout hébergeur statique (Netlify, GitHub Pages) sans configuration. [Ticket Hébergement]
- CSS existant redécoupé en `<style scoped>` par composant ; variables et conteneur 520px dans `styles/global.css` ; `<meta name="viewport">`. Aucun travail responsive.
- Déploiement : `make build`, drag-and-drop de `dist/` sur Netlify, pas de CI. `dist/` reste ignoré par git.

## Qualité

- Vitest sur `domain/` seulement ; golden JSON du générateur produit **une fois** par `docs/tools/` depuis l'ancien code (dates de référence 2026-10-16, 2026-10-23, 2026-11-16). [Ticket Tests]
- `vue-tsc` au build, ESLint + Prettier + `.editorconfig`, pas de CI.
- `docs/recette.md` : recette manuelle courte, passée ancienne et nouvelle version côte à côte contre le Supabase local, desktop + mobile (DevTools) : inscription (avec/sans « Je débute », « avec enfant »), novice seul → avertissement binôme, retrait, ajout de date, 3 filtres seuls et combinés, « Voir plus », anciennes permanences, « Copier le lien », erreur réseau.
- Makefile racine : `install`, `dev`, `db-start`, `db-stop`, `db-reset`, `test`, `lint`, `format`, `typecheck`, `build`, `check` (lint + typecheck + test).

## Plan de migration

Chaque étape se termine sur un critère vérifiable. À découper en tickets dans `.scratch/refonte-vue/issues/` au moment de l'exécution.

0. **Préalable** : committer `index.html` (le déplacer en `docs/legacy/index.html`), `GLOSSARY.md`, `docs/`, `.scratch/`. Schéma réel de `avec_enfant` vérifié : `boolean not null default false` (voir le ticket Choix de la base locale) ; comparer le reste des tables au README via `supabase db pull` ou le dashboard. *Fait quand* : l'ancienne version est dans git et le schéma de prod est noté.
1. **Scaffold** : `npm create vue@latest`, hash history, `base: './'`, viewport, `.editorconfig`, Makefile. *Fait quand* : `make check` passe sur une page vide.
2. **Domaine + tests** : `types`, `dates`, `shifts` (récurrences en donnée), script golden dans `docs/tools/`, tests de `shiftStatus` / filtres / `mergeShifts` / bornes. *Fait quand* : `make test` vert, golden identique à l'ancien code.
3. **Supabase local** : `supabase init`, migration initiale (tables, RLS, policies, `avec_enfant`), `.env.*`. *Fait quand* : `make db-reset` crée le schéma et l'ancien `index.html`, pointé sur le local, fonctionne.
4. **Repository + `useShifts`** : `supabase.ts`, `shiftsRepo.ts` (mapping), composable avec `loading`/`error`. *Fait quand* : lecture, ajout et suppression marchent contre le local.
5. **Composants + CSS** : les 8 composants et la vue, CSS scoped à l'identique. *Fait quand* : la page rend comme l'ancienne sur desktop et mobile.
6. **Recette** : écrire `docs/recette.md`, la dérouler sur les deux versions. *Fait quand* : tous les parcours donnent le même résultat (hors écarts assumés).
7. **Bascule** : `make build`, déploiement de `dist/` sur Netlify ; mettre à jour `README.md` (nom du fichier, schéma SQL, démarrage local) et `AGENTS.md` (architecture). *Fait quand* : l'URL partagée aux bénévoles sert la nouvelle version et la doc décrit le nouveau projet.
8. **Apprentissage** : séance `/teach` sur les bases de Vue rencontrées (`ref`/`computed`, props/emit, composables, `<script setup>`), en analogie avec Angular.
