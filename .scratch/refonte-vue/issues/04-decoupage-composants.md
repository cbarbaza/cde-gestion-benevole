# Découpage en composants et arborescence

Type: grilling
Status: resolved
Blocked by: 02, 03

## Question

Quel découpage de l'appli actuelle : arbre de composants (liste des permanences, carte, filtres, formulaire d'inscription, ajout de date…), composables, module de domaine pur (`generateDefaultShifts`, `shiftStatus`, formats de date, sans dépendance Vue), couche repository, et ossature de routage/layout qui permettra d'ajouter des pages sans refonte (un seul onglet actif pour l'instant) ? Arborescence de dossiers, conventions de nommage, frontières (qui possède `state`/filtres/`visibleCount`).

## Progression (en cours)

- Q1 validée : arborescence `src/{router,views,components,composables,domain,api,styles}`, une seule route `/` → `PermanencesView`, pas de composant de navigation anticipé (extension = route + vue + `<nav>` dans `App.vue`).
- Q2 à Q5 (propriété de l'état, domaine pur, nommage anglais/UI français, CSS) : en attente de réponse du dev.
- Souhait du dev : ne connaît pas Vue, veut apprendre au passage. Prévoir à la fin une séance pédagogique (`/teach`) sur les bases de Vue effectivement rencontrées dans le découpage.

## Answer

Q1 à Q5 validées par le dev.

- **Arborescence** : `src/{router,views,components,composables,domain,api,styles}` + `main.ts`, `App.vue`. Une seule route `/` → `views/PermanencesView.vue`. Extension future = route + vue + `<nav>` dans `App.vue` (pas de composant de navigation anticipé). Composants : AppHeader, Legend, FilterBar, ShiftList, ShiftCard, SignupChip, SignupForm, AddShiftForm.
- **État** : `useShifts()` (état module) possède les données, `loading`/`error` et `addShift`/`addSignup`/`removeSignup`, seul appelant de `shiftsRepo`. `PermanencesView` possède filtres, `showFilters`, `showPast`, `visibleCount` (34, +5, remis à 34 au changement de filtre/« anciennes »), `openAddForm`. `ShiftList` possède `openSignupFor` (un seul formulaire ouvert). Enfants = props + événements. `alert`/`confirm` conservés.
- **Domaine pur** (`domain/shifts.ts`, `dates.ts`, `types.ts`) : sans Vue, « aujourd'hui » passé en paramètre ; `shiftStatus` renvoie aussi `needsBinome` (supprime la duplication avec `renderCard`). Texte/classe du badge restent dans `ShiftCard`.
- **Nommage** : identifiants anglais, UI française, colonnes SQL inchangées ; mapping (`prenom→firstName`, `premiere→isNovice`, `avec_enfant→withChild`, `shift_id→shiftId`) confiné à `shiftsRepo.ts`. Vocabulaire dans `GLOSSARY.md`.
- **CSS** : `<style scoped>` par composant, variables + conteneur 520px dans `styles/global.css`, meta viewport, aucun travail responsive, une vérification visuelle manuelle sur mobile.
- **Changement de comportement bénéfique** : l'interpolation Vue échappe `shift.label` (XSS stocké actuel via `extra_shifts` corrigé d'office).
