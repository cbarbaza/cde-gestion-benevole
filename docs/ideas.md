# Idées d'évolution

Liste unique des idées pas encore planifiées. Une idée = un titre, une ligne de gist, ce qui la bloque. Pas de spec ici.

**Promotion** : quand une idée mérite d'être creusée, lancer `/wayfinder` dessus (carte dédiée dans `.scratch/<slug>/map.md`), puis remplacer son entrée ici par `→ carte : <lien>`. Une idée écartée de la carte d'un effort (section *Out of scope*) est ajoutée ici, et la carte pointe vers ce fichier.

## Idées

- **Ouvertures périodiques configurables** : créer depuis la zone privée de nouveaux types d'ouverture automatiques (aujourd'hui 2 codés en dur : classique mercredi/samedi, café des (futur·es) bébés le vendredi). Bloqué par : zone privée. Prépare : `generateDefaultShifts` piloté par une liste de récurrences (carte `refonte-vue`).
- **Page « procédure publique »** pour les bénévoles : contenu statique d'abord ; éditable en ligne ? à décider. Bloqué par : besoin d'édition non exprimé.
- **Zone privée** (Supabase Auth, compte unique créé à la main) : contenu à définir (voir les inscrits, supprimer, créer des créneaux, exporter ?). Touche la RLS, aujourd'hui ouverte. Bloqué par : besoin trop flou.
- **Menu à onglets** : inscription / procédure / privé. Bloqué par : au moins une 2e page. L'ossature (routeur, `views/`) est prévue par la carte `refonte-vue`.

## Bugs identifiés

- **Deux permanences récurrentes le même jour partagent leurs inscriptions** : l'`id` d'une récurrente est sa date (`YYYY-MM-DD`), donc deux récurrences sur le même jour (ex. samedi matin + samedi après-midi) ont le même `shift_id`. Leurs inscrits se mélangent et le statut « validée » se calcule sur la somme. Pas atteignable aujourd'hui (une récurrence par jour de semaine) mais `RECURRENCES` l'accepterait sans erreur. Piste : un `id` qui inclut la récurrence (`2026-12-05-matin`) ; casse la correspondance avec les `shift_id` déjà en base.
