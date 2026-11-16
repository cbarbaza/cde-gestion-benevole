# Options de base locale « transposable à Supabase »

Ticket : `../issues/01-options-base-locale.md`. Date : 2026-11-16.
Légende : **[doc]** = lu dans la source citée ; **[inféré]** = déduction (à vérifier) ; **[non vérifié]** = non confirmé par une source primaire lue ici.

## Point clé

`supabase-js` ne parle pas SQL : il envoie du HTTP à PostgREST (`/rest/v1/...`) avec une clé `apikey`. « Même code applicatif » = **même URL + clé injectables** (`createClient(url, key)`), ou un client substitut derrière le même repository. Seule l'option (a) fournit un vrai endpoint PostgREST.
- `createClient(url, key, options)` : l'URL et la clé sont les seuls éléments qui pointent vers un projet ; `global.fetch` permet de remplacer le transport. [doc] https://supabase.com/docs/reference/javascript/initializing
- RLS : chaque requête API est mappée au rôle `anon` ou `authenticated` ; les grants sont évalués avant les policies (erreur `42501` si manquant) ; RLS activée sans policy = aucune donnée accessible avec la clé publishable. [doc] https://supabase.com/docs/guides/database/postgres/row-level-security

## Comparatif

| | (a) Supabase CLI local | (b) PGlite | (c) SQLite | (d) mémoire / localStorage |
|---|---|---|---|---|
| Prérequis | Docker (ou Podman/OrbStack/Rancher) + CLI ; Docker Desktop conseillé sur Linux | npm (`@electric-sql/pglite`), rien d'autre | lib WASM (sql.js, wa-sqlite) ou natif | aucun |
| Poids | Plusieurs conteneurs (Postgres, Auth, Storage, Studio…), 1er démarrage = téléchargement d'images | Postgres en WASM, tourne dans le navigateur/Node ; taille du noyau [non vérifié] | léger | nul |
| Fidélité SQL/contraintes | Totale (vrai Postgres + PostgREST) | Vrai Postgres : types, contraintes, SQL identiques ; extensions dispo (uuid-ossp, pgcrypto…) | Dialecte différent (pas de `gen_random_uuid`, `timestamptz`, policies) | Aucune (contraintes à réécrire en JS) |
| RLS / PostgREST / supabase-js | Oui, identique à la prod | Postgres supporte RLS [inféré], mais **pas de PostgREST** : supabase-js ne s'y branche pas tel quel | Non | Non |
| Changement de code | Aucun (changer URL + clé) | Réécrire l'accès : repository avec 2 implémentations (supabase-js / PGlite SQL) ou mini-shim `global.fetch` [inféré] | Idem, plus de divergence de dialecte | Repository à 2 implémentations (existe déjà de fait : `mockMode`) |
| Persistance | Volume Docker ; `supabase stop` garde la base | Mémoire, fichier (Node) ou IndexedDB `idb://` | Selon lib | localStorage |

## Détails et sources

### (a) Supabase CLI local
- Nécessite un runtime de conteneurs compatible Docker ; Docker Desktop suggéré sur Linux. Un mode `supabase stack` sans Docker est **expérimental** (Linux, Apple silicon). [doc] https://supabase.com/docs/guides/local-development
- `supabase init` (crée `supabase/`, local, sans login) puis `supabase start` (1er run lent : images). API : `http://127.0.0.1:54321`, Postgres : `127.0.0.1:54322`, Studio : `:54323` ; la CLI affiche clés publishable/secret. Migrations dans `supabase/migrations`, données de test via `supabase/seed.sql` ; `supabase stop` conserve la base. [doc] https://supabase.com/docs/guides/local-development/cli/getting-started
- Un seul projet local à la fois avec les ports par défaut. [doc] idem
- Pour ce projet : le SQL du README (tables + policies ouvertes) devient une migration, rejouable à l'identique en prod. C'est la seule option qui teste réellement RLS et les appels PostgREST.
- Coût : Docker sur la machine du dev ; pas de CI ici, donc acceptable.

### (b) PGlite
- Postgres exécuté depuis JS (Node/Bun/Deno ou navigateur). Sans argument : en mémoire ; chemin de fichier en Node ; `idb://nom` = IndexedDB dans le navigateur. `.exec` accepte plusieurs instructions (migrations), `.query` est paramétrée. [doc] https://pglite.dev/docs/
- **Une seule connexion exclusive** ; worker multi-onglets proposé. [doc] idem
- `pglite-socket` expose PGlite via le protocole filaire Postgres (psql, node-postgres, postgres.js) ; la page ne mentionne ni PostgREST ni supabase-js ; pas de SSL ; connexions multiples « pas toutes garanties ». [doc] https://pglite.dev/docs/pglite-socket
- La liste d'extensions ne contient aucune couche REST ni extension Supabase. [doc] https://pglite.dev/extensions/
- Donc : vrai SQL Postgres, mais supabase-js ne marche pas dessus sans brique supplémentaire (PostgREST devant le socket : [inféré], non documenté, aucun source lue ici). Les rôles `anon`/`authenticated` et grants de Supabase devraient être recréés à la main [inféré].
- Atout : zéro install, utilisable dans le navigateur (pratique pour un `index.html` sans build) et hook Vue disponible. [doc] https://pglite.dev/docs/

### (c) SQLite
- Aucune source primaire consultée : écartée d'office. Dialecte et modèle de sécurité différents de Postgres ; ni RLS ni PostgREST ; fidélité inférieure à (b) pour un effort comparable. [inféré]

### (d) Mémoire / localStorage
- C'est déjà le **mode démo** actuel (`mockMode` + `seedMockData()`, cf. `AGENTS.md`). Utile pour l'UI hors ligne ; ne valide ni contraintes SQL ni RLS ; écritures non fiables. [doc projet] `AGENTS.md`

## Recommandation (à trancher par le dev)

**(a) Supabase CLI local**, si Docker est acceptable : un seul changement de configuration (URL `http://127.0.0.1:54321` + clé locale), le schéma du README devient une migration versionnée, RLS et PostgREST sont testés pour de vrai. C'est la seule option qui respecte « le code applicatif ne change pas ».
Garder **(d)** comme repli sans Docker (déjà en place via `mockMode`), à formaliser en un repository à deux implémentations si la refonte Vue l'exige.
**(b) PGlite** seulement si l'on veut une base Postgres 100 % in-browser sans Docker et que l'on accepte d'écrire une 2e implémentation d'accès aux données : fidélité SQL bonne, fidélité API nulle.
**(c)** à écarter.

## Limites de cette recherche
- Docs PostgREST (HTTP 429) non lues ; taille WASM de PGlite et support RLS dans PGlite non confirmés par source ; aucune source primaire sur SQLite ; aucun test pratique réalisé.
- Écart signalé : la colonne `avec_enfant` de `signups` est absente du SQL du README ; la migration locale devra l'inclure.
