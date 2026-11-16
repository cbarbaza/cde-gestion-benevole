# Options de base locale « transposable à Supabase »

Type: research
Status: resolved
Blocked by:

## Question

Pour tester l'appli en local sans Supabase cloud, quelles sont les options réalistes, et que valent-elles pour ce projet (2 tables `extra_shifts` / `signups`, accès via `@supabase/supabase-js`, un seul dev, pas de CI) ?

Comparer au minimum : (a) Supabase CLI local (`supabase start`, Docker), (b) PGlite (Postgres WASM) ou équivalent in-browser derrière le même repository, (c) SQLite, (d) store en mémoire/localStorage. Pour chacune : poids/prérequis (Docker ?), fidélité vs vrai Supabase (mêmes requêtes, mêmes contraintes SQL, RLS), effort pour que le code applicatif ne change pas entre local et prod, sources primaires citées.

## Answer

Comparatif complet : [research/01-base-locale.md](../research/01-base-locale.md).

- `supabase-js` appelle PostgREST en HTTP : « code inchangé » = seulement changer URL + clé.
- (a) Supabase CLI local : Docker requis, vrai Postgres + PostgREST + RLS, API sur `127.0.0.1:54321` ; seule option sans changement de code.
- (b) PGlite : vrai Postgres en WASM (mémoire/IndexedDB), sans install, mais pas de PostgREST : supabase-js ne s'y branche pas, il faut une 2e implémentation d'accès.
- (c) SQLite : dialecte différent, ni RLS ni PostgREST ; écartée.
- (d) mémoire/localStorage : équivaut au `mockMode` actuel ; UI seulement, ni contraintes ni RLS.
- Recommandation : (a) si Docker acceptable, (d) en repli ; (b) seulement pour du 100 % navigateur sans Docker.
- Limites : docs PostgREST non lues (429), taille de PGlite et RLS dans PGlite non confirmées.
