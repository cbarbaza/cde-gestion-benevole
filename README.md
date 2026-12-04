# Permanences

Appli web mobile d'inscription des bénévoles aux permanences du Café des enfants. Vue 3 + Vite + TypeScript, données dans Supabase. Vocabulaire métier : [`GLOSSARY.md`](GLOSSARY.md).

> L'ancienne version (un seul `index.html` en JS vanilla) et son README sont conservés dans [`docs/legacy/`](docs/legacy/). Elle sert de référence pour la recette ([`docs/recette.md`](docs/recette.md)).


* Netlifly dev : [![Netlify Status](https://api.netlify.com/api/v1/badges/f7f412ab-cfd6-4542-934e-5c80278e5806/deploy-status)](https://app.netlify.com/projects/dev-gestion-benevole-cde/deploys)


## Prérequis

- **Node** `^22.18` ou `>=24.12`, avec npm.
- **Docker** (la base locale tourne dans des conteneurs gérés par la CLI Supabase).
- `make`.

## Lancer en local

```bash
make install     # dépendances npm (dont la CLI Supabase)
make db-start    # base locale + API (1er lancement lent : téléchargement des images Docker)
```

`make db-start` affiche, à la fin, l'URL de l'API et la clé `PUBLISHABLE_KEY`. On les retrouve avec `npx supabase status`. Créer alors le fichier `.env.local` (ignoré par git) :

```bash
cp .env.example .env.local
# puis remplacer VITE_SUPABASE_KEY par la PUBLISHABLE_KEY affichée
```

```bash
make dev         # http://localhost:5173
```

Le schéma (tables, RLS, policies) vient de `supabase/migrations/` et est appliqué automatiquement au démarrage de la base. Studio, pour inspecter les données : http://127.0.0.1:54323.

## Commandes

| Commande | Rôle |
|---|---|
| `make dev` | serveur de développement |
| `make db-start` / `make db-stop` | démarrer / arrêter la base locale |
| `make db-migrate` | applique les nouvelles migrations sur la base **locale** (garde les données) |
| `make db-reset` | recréer la base **locale** depuis les migrations (efface ses données) |
| `make test` | tests Vitest (domaine) |
| `make lint` / `make format` | ESLint / Prettier (écriture) |
| `make typecheck` | `vue-tsc` |
| `make check` | lint + format + typecheck + tests |
| `make build` | build de production dans `dist/` |

`make db-reset` ne touche que la base locale. Ne jamais lancer la CLI Supabase avec `--remote`, ni `link` / `db push`, sur le projet de production depuis un poste : la prod n'est migrée que par le workflow manuel `deploy-prod` (voir [`docs/deploiement-dev.md`](docs/deploiement-dev.md)).

## Architecture

```
src/
  views/PermanencesView.vue   page unique (route "/", routage en hash)
  components/                 composants d'affichage (CSS scoped)
  composables/useShifts.ts    état partagé + écritures
  api/                        client Supabase, repository (seul module qui connaît les colonnes)
  domain/                     règles métier en TypeScript pur (testées)
supabase/migrations/          schéma versionné
docs/                         recette, outils, idées, ancienne version
```

Les permanences récurrentes (mercredi, samedi, vendredi « Café des (futur·es) bébés ») ne sont pas stockées : `generateDefaultShifts` les calcule à chaque chargement. Détails dans [`.scratch/refonte-vue/spec.md`](.scratch/refonte-vue/spec.md).

## Déployer

Hébergement statique, par exemple Netlify (glisser-déposer) :

1. Créer `.env.production` (ignoré par git, jamais commité) avec l'URL et la clé publishable de la base de production (voir `.env.example`), puis `make build` : le build lit ce fichier.
2. Netlify, onglet **Deploys** : déposer le dossier **`dist/`** complet. L'URL ne change pas.

Le routage en hash et `base: './'` rendent le même build valable sur tout hébergeur statique (Netlify, GitHub Pages) sans configuration.

## Données

- Deux tables : `extra_shifts` (permanences ajoutées à la main) et `signups` (inscriptions).
- Aucune authentification : la RLS est ouverte volontairement, toute personne ayant le lien peut lire, s'inscrire et retirer une inscription. Ne rien stocker de sensible.
- Le plan gratuit Supabase met un projet en pause après 7 jours sans activité : le réveiller depuis le dashboard au besoin.

## Licence

[0BSD](LICENSE) : réutilisation libre pour tout usage, sans attribution requise, sans garantie ni responsabilité de l'auteur.
