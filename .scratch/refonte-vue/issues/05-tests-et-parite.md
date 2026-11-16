# Stratégie de tests et preuve de parité fonctionnelle

Type: grilling
Status: resolved
Blocked by:

## Question

Comment prouve-t-on que la version Vue est iso-fonctionnelle (hors écarts assumés : mode démo supprimé, XSS corrigé) alors qu'il n'existe aucun test ? Quoi tester avec Vitest dans `domain/` (génération des récurrents incluant le vendredi « Café des (futur·es) bébés » à partir de `CAFE_BEBES_START`, `shiftStatus`, `matchesFilters`, `mergeShifts`, dates) ; faut-il figer des cas de référence calculés par l'ancien `index.html` (golden) ; test de composants ou parcours manuel (checklist) pour le reste ; quand et comment lancer (`npm test`, pas de CI) ?

## Answer

Q1 à Q4 validées par le dev.

- **Tests** : Vitest sur `domain/` uniquement (pas de tests de composants ni d'e2e). Cas écrits à la main pour `shiftStatus` (0, 1, 2 novices, novice + confirmé·e, `needsBinome`), `matchesFilters` (ET des 3 filtres), `mergeShifts` (tri, passé masqué, fusion) et `generateDefaultShifts` (« aujourd'hui » fixe : bornes du vendredi, fenêtre de 60 jours, taille du futur).
- **Parité du générateur** : test golden. Un script jetable exécute l'ancien `generateDefaultShifts` (extrait d'`index.html`) pour 2-3 dates de référence (ex. 2026-10-16, 2026-10-23, 2026-11-16) ; la sortie est figée en JSON commité ; le nouveau code doit la reproduire à l'identique. Scripts et outils annexes dans `docs/tools/`.
- **Parité du reste** : recette manuelle courte et simple, rédigée dans `docs/recette.md`, passée une fois ancienne/nouvelle version côte à côte contre le Supabase local, desktop + mobile (DevTools) : inscription (avec/sans « Je débute », « avec enfant »), novice seul → avertissement binôme, retrait d'inscription, ajout de date, 3 filtres seuls et combinés, « Voir plus », anciennes permanences, « Copier le lien », erreur réseau (nouveau).
- **Garde-fous** : `npm test`, `vue-tsc` au build, ESLint (eslint-plugin-vue + typescript-eslint) + Prettier + `.editorconfig`, tels que générés par `npm create vue@latest`. Pas de CI.
- **Makefile à la racine** avec les commandes utiles : au minimum `install`, `dev`, `db-start`, `db-stop`, `db-reset`, `test`, `lint`, `format`, `typecheck`, `build`, `check` (lint + typecheck + test).
- **Prérequis** : `index.html` est non suivi par git → le committer (ou le déplacer dans `docs/legacy/`) avant toute migration ; c'est la référence de parité.
- **Détail de conception noté** (vétoable) : `generateDefaultShifts` prend la liste des récurrences en donnée (`{ weekday, label, startDate? }`) au lieu de trois `if` codés en dur dupliqués dans deux boucles. Même sortie (le golden le prouve) et prépare l'idée « nouvelles ouvertures périodiques » sans l'implémenter.
