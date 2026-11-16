# Choix de la base locale et forme du repository

Type: grilling
Status: resolved
Blocked by: 01

## Question

Quelle base locale retenir (voir les options de la recherche), et quelle est la forme du module repository qui l'isole de Supabase : interface minimale, où vit le schéma SQL (migrations versionnées ? incluant `avec_enfant`), comment on bascule local/prod (variable d'env Vite ?), et le mode démo actuel (bandeau orange en cas d'injoignabilité) survit-il ?

- **Base locale** : Supabase CLI local (Docker), API sur `127.0.0.1:54321`. Choisie par le dev.
- **Schéma versionné** : `supabase/migrations/` dans le repo, alignée sur le schéma de prod, avec `avec_enfant` (colonne ajoutée en prod sans maj du README). Le dev vérifie une fois le schéma réel (`supabase db pull` ou dashboard), notamment `not null`/default de `avec_enfant`. Le SQL du README est remplacé par un renvoi vers la migration.
- **Bascule local/prod** : variables Vite `VITE_SUPABASE_URL` / `VITE_SUPABASE_KEY`. `.env.local` (non commité, local), `.env.production` (commité : URL + clé publishable, déjà publiques dans le HTML actuel), `.env.example` documenté. Aucune logique de bascule dans le code. Jamais de clé secrète/service_role dans le repo.
- **Mode démo supprimé** (écart volontaire à l'iso-fonctionnel : le repli automatique sur de fausses données non persistées était un piège). `mockMode`/`seedMockData`/bandeau orange disparaissent ; en cas d'échec réseau, message d'erreur explicite à la place de la liste.
- **Repository** : un seul module concret `shiftsRepo.ts` (list/add/delete pour `extra_shifts` et `signups` + types de ligne), seul fichier important `supabase-js`. Pas d'interface abstraite tant qu'il n'y a qu'une implémentation.
- Sécurité : clé publishable publique par conception, RLS ouverte voulue (voir README) ; non modifiée dans cet effort.

- **Schéma de prod vérifié** (capture du dashboard Supabase) : `signups.avec_enfant` est `bool`, défaut `false`, non nullable, ni clé ni unique, pas de CHECK. La migration initiale utilise donc `avec_enfant boolean not null default false`.
