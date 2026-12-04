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
2. *Production branch* : `develop`.
3. Build command `npm run build`, publish directory `dist`.
4. *Site configuration → Environment variables* :
   - `VITE_SUPABASE_URL` = URL du projet **dev**
   - `VITE_SUPABASE_KEY` = clé publishable du projet **dev**
5. Nommer le site (ex. `permanences-dev`) : l'URL devient `permanences-dev.netlify.app`.

La production est un site Netlify à part, déployé par `deploy-prod` (§7).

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
3. Pousser sur `develop` (la CI lance `make check`), puis déclencher le workflow `deploy-dev` (§5) : il applique les migrations puis déploie le front.
4. Recetter sur le site de dev (`docs/recette.md`).
5. Mettre en prod : fusionner dans `main`, puis lancer le workflow `deploy-prod` (§7). Il applique les migrations puis déploie le front.

Règle de migration : rétrocompatible (ajouter avant de retirer), pour que le front de prod encore en ligne continue de marcher pendant la bascule.

## 5. Automatiser avec GitHub Actions

Compte gratuit + dépôt public : minutes Actions illimitées. Le front et la base sont liés (le front attend le schéma), donc **migrations et déploiement partent ensemble, à la demande**, ce qui évite aussi de consommer des crédits Netlify à chaque push.

| Workflow | Déclencheur | Rôle |
|---|---|---|
| `dev.yml` | PR, push sur `develop` | `make check` (lint, format, typecheck, tests) |
| `deploy-dev.yml` | **à la main** (*Actions → deploy-dev → Run workflow*) | `supabase db push` sur la base dev, puis build et déploiement Netlify dev |
| `deploy-prod.yml` | **à la main**, depuis `main` uniquement | `make check`, migrations prod, puis déploiement Netlify prod (§7) |

Dans `deploy-dev.yml`, un seul job : si la migration échoue, le front n'est pas déployé.

Mise en place (une fois) :

1. Netlify → site dev → *Project configuration → Developer settings → Build settings* → *Build status* : **Stopped builds**, puis *Save* (sinon Netlify continue de construire à chaque push).
2. Netlify → *User settings → Applications → Personal access tokens* : créer un jeton. *Project configuration → General → Project details* : copier le *Project ID* (= Site ID).
3. GitHub → *Settings → Secrets and variables → Actions* :
   - Secrets : `DEV_DB_URL` (URL session pooler, §1), `NETLIFY_AUTH_TOKEN`, `NETLIFY_DEV_SITE_ID`.
   - Variables (non secrètes : URL et clé publishable) : `DEV_SUPABASE_URL`, `DEV_SUPABASE_KEY`.

Points d'attention :

- **Dépôt public** : l'URL de base (mot de passe inclus) uniquement via `secrets`, jamais en clair.
- **Prod** : ses secrets sont dans GitHub, mais seul `deploy-prod` (manuel, `main` uniquement) les utilise ; ne jamais mettre `PROD_DB_URL` dans un workflow lancé par push ou PR.
- **Pause Supabase gratuite** après 7 jours d'inactivité : le `db push` échoue tant que le projet dev n'est pas réveillé depuis le dashboard.
- Les *Supabase branches* sont payantes : d'où « un projet = un environnement ».
- Chaque déploiement Netlify coûte des crédits quelle que soit l'origine du build : l'économie vient du déclenchement manuel.

## 7. Production : déploiement manuel via GitHub Actions

Workflow `deploy-prod.yml`, déclenchement manuel uniquement (*Actions → deploy-prod → Run workflow*) et **seulement depuis `main`**. Il lance `make check`, applique les migrations sur la base de prod, puis déploie sur le site Netlify de prod. Arrêt à la première étape qui échoue.

Secrets (valeurs sensibles) : `PROD_DB_URL` (session pooler du projet prod), `NETLIFY_PROD_SITE_ID` (`NETLIFY_AUTH_TOKEN` est partagé avec la dev). Variables : `PROD_SUPABASE_URL`, `PROD_SUPABASE_KEY`. Pour la prod, mettre aussi Netlify prod en *Stopped builds*.

Qui peut lancer un workflow : uniquement les personnes ayant l'accès **écriture** au dépôt. Le public peut lire le code mais ne peut ni déclencher un workflow manuel, ni lire les secrets. Les PR de forks ne reçoivent jamais les secrets, et `deploy-prod` n'a pas d'autre déclencheur. Garde-fous en plus (gratuits sur dépôt public) : *Settings → Environments → production* → *Required reviewers* (vous), pour une validation avant chaque déploiement. Ne donner l'accès écriture à personne d'autre sans y réfléchir : une personne en écriture peut créer une branche avec un workflow qui lit les secrets.
