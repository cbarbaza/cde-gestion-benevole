# Plateforme de dev : déploiement et migrations

Un environnement `dev` complet, isolé de la production : **un site Netlify** + **un projet Supabase** distincts. Les données de dev sont jetables.

## 1. Créer la base de dev (une fois)

1. supabase.com → *New project* (ex. `permanences-dev`, même région que la prod). Noter le mot de passe de la base.
2. *Project Settings → API* : relever l'URL `https://<ref-dev>.supabase.co` et la clé `publishable`.
3. *Connect → Session pooler* : copier l'URL de connexion Postgres (`postgresql://postgres.<ref-dev>:<mot-de-passe>@aws-0-<region>.pooler.supabase.com:5432/postgres`). Le pooler est en IPv4, ce que le direct n'est pas (utile pour GitHub Actions, §5).
4. Appliquer le schéma (voir §3).

## 2. Créer le site Netlify de dev (une fois)

Le plus simple : laisser Netlify construire depuis GitHub (pas besoin d'Action pour le front).

1. Netlify → *Add new site → Import from Git* → le dépôt GitHub.
2. *Production branch* : `dev` (créer la branche `dev` : `git switch -c dev && git push -u origin dev`).
3. Build command `npm run build`, publish directory `dist`.
4. *Site configuration → Environment variables* :
   - `VITE_SUPABASE_URL` = URL du projet **dev**
   - `VITE_SUPABASE_KEY` = clé publishable du projet **dev**
5. Nommer le site (ex. `permanences-dev`) : l'URL devient `permanences-dev.netlify.app`.

La production reste un site à part (dépôt manuel de `dist/` avec `.env.production`). Rien à changer.

## 3. Migrations vers la base de dev

Sans `supabase link` : on passe l'URL de connexion explicitement, pour ne jamais associer le dossier local à un projet distant (la règle « jamais de CLI Supabase sur la prod » reste ainsi sûre).

```bash
export DEV_DB_URL='postgresql://postgres.<ref-dev>:<mot-de-passe>@aws-0-<region>.pooler.supabase.com:5432/postgres'
npx supabase db push --db-url "$DEV_DB_URL" --dry-run   # liste ce qui serait appliqué
npx supabase db push --db-url "$DEV_DB_URL"
```

Ne jamais mettre l'URL de prod dans `DEV_DB_URL`. Ne jamais commiter l'URL (elle contient le mot de passe).

## 4. Flux courant

1. Développer en local (`make dev`, base locale). Nouvelle migration : `npx supabase migration new <nom>`, puis `make db-migrate`.
2. `make check`.
3. Pousser sur `dev` : Netlify redéploie le front. Appliquer les migrations (§3, ou §5 automatique).
4. Recetter sur le site de dev (`docs/recette.md`).
5. Mettre en prod **à la main**, migrations d'abord (SQL Editor du dashboard prod ou procédure habituelle), puis `make build` + dépôt de `dist/`.

Règle de migration : rétrocompatible (ajouter avant de retirer), pour que le front de prod encore en ligne continue de marcher pendant la bascule.

## 5. Automatiser avec GitHub Actions

Oui, et c'est léger. Compte gratuit + dépôt public : minutes Actions illimitées.

| Étape | Automatisation | Comment |
|---|---|---|
| Front → Netlify dev | Déjà automatique | Intégration Git de Netlify (§2), pas d'Action |
| Migrations → Supabase dev | Une Action | `supabase db push --db-url` au push sur `dev` |
| `make check` | Une Action | lint + typecheck + tests, sur les PR |
| Prod | **Non**, volontairement | Garder le geste manuel (garde-fou) |

Secret à créer : *GitHub → Settings → Secrets and variables → Actions* → `DEV_DB_URL` (URL session pooler, §1).

`.github/workflows/dev.yml` :

```yaml
name: dev
on:
  push:
    branches: [dev]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: make check

  migrate:
    if: github.event_name == 'push'
    needs: check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npx supabase db push --db-url "${{ secrets.DEV_DB_URL }}"
```

Points d'attention :

- **Dépôt public** : ne jamais mettre d'URL/mot de passe en clair dans le workflow, seulement via `secrets`. Les PR venant de forks n'ont pas accès aux secrets (c'est voulu) ; d'où `migrate` limité aux `push`.
- **Pas de secret de prod** dans GitHub : ainsi aucune Action ne peut toucher la prod.
- **Pause Supabase gratuite** après 7 jours d'inactivité : un `db push` échouera tant que le projet dev n'est pas réveillé depuis le dashboard.
- Le plan gratuit ne donne pas les *Supabase branches* (payant) : d'où ce schéma « un projet = un environnement ».

## 6. Déploiement du front à la demande (économiser les crédits Netlify)

Chaque déploiement Netlify coûte des crédits, quelle que soit l'origine du build. On évite donc le déploiement à chaque push : le workflow `deploy-dev.yml` se lance à la main (GitHub → *Actions* → *deploy-dev* → *Run workflow*).

Mise en place (une fois) :

1. Netlify → site dev → *Site configuration → Build & deploy → Continuous deployment* → **Stop builds** (sinon Netlify continue de construire à chaque push).
2. Netlify → *User settings → Applications → Personal access tokens* : créer un jeton. *Site configuration → General* : copier le *Site ID*.
3. GitHub → *Settings → Secrets and variables → Actions* :
   - Secrets : `NETLIFY_AUTH_TOKEN`, `NETLIFY_DEV_SITE_ID`.
   - Variables (non secrètes : URL et clé publishable) : `DEV_SUPABASE_URL`, `DEV_SUPABASE_KEY`.
