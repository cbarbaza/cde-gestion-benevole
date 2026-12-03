# Recette manuelle

Prouve que la nouvelle version (Vue) se comporte comme l'ancienne (`docs/legacy/index.html`). À dérouler **une fois, côte à côte**, contre la base **locale**, en desktop puis en mobile (DevTools, ~390 px de large). Cocher chaque ligne pour les deux versions.

## Écarts assumés (pas des échecs)

- Mode démo supprimé : base injoignable → **message d'erreur** à la place de la liste (l'ancienne affiche des données factices + bandeau orange).
- Un intitulé contenant du HTML (`<b>x</b>`) s'affiche **en texte brut** dans la nouvelle version (faille XSS corrigée).
- Les pastilles d'inscrits sont triées par date d'inscription (ordre indéfini avant).

## Préparation

1. `make db-start`, `.env.local` renseigné (voir `README.md`), puis `make db-reset` pour partir d'une base vide.
2. Nouvelle version : `make dev`.
3. Ancienne version : **ne jamais ouvrir `docs/legacy/index.html` tel quel, il écrit dans la base de production.** Créer une copie pointée sur le local :

   ```bash
   sed 's#https://zkpmhnckbfkugdacpizz.supabase.co#http://127.0.0.1:54321#; s#sb_publishable_[A-Za-z0-9_-]*#<PUBLISHABLE_KEY locale>#' \
     docs/legacy/index.html > /tmp/legacy-local.html
   ```

   La servir (`npx http-server /tmp -p 5002`, ou n'importe quel serveur statique) et l'ouvrir sur `http://localhost:5002/legacy-local.html`.
4. Les deux versions lisent la même base : une inscription faite dans l'une apparaît dans l'autre après rechargement. Pour une comparaison indépendante, `make db-reset` entre les deux passes.

## Parcours

Ancienne | Nouvelle

### 1. Affichage initial

- [ ] Les permanences à venir sont listées par mois (titre du mois en majuscule initiale), triées par date. Mercredi et samedi matin, vendredi « Café des (futur·es) bébés » **à partir du 23/10/2026 inclus**.
- [ ] Sans inscrit, chaque carte : bordure rouge, badge « Aucun·e inscrit·e ».
- [ ] Rechargement de la page : les données persistent.

### 2. Inscription

- [ ] « S'inscrire à cette permanence » ouvre le formulaire (Prénom, « Je débute », « Je suis avec enfant(s) »). Un seul formulaire ouvert à la fois : en ouvrir un second ferme le premier.
- [ ] Prénom vide + « S'inscrire » : rien n'est enregistré, le champ prend le focus.
- [ ] Prénom seul : pastille avec le prénom, carte « 1 personne — il en manque » (orange).
- [ ] Avec « Je débute » : pastille dorée avec 🌱.
- [ ] Avec « avec enfant(s) » : 👶 devant le prénom.
- [ ] « Annuler » ferme le formulaire sans rien enregistrer.
- [ ] Un prénom avec accents et apostrophe (`Zoé`, `N'Diaye`) s'affiche correctement.

### 3. Statut et avertissement binôme

Sur une même permanence :

- [ ] 1 confirmé·e seul·e : « 1 personne — il en manque », orange, pas d'avertissement.
- [ ] 1 novice seul·e : orange + « ⚠️ Il faut au moins un·e bénévole confirmé·e avec un·e novice. »
- [ ] 2 novices : « Il faut un·e confirmé·e », orange, avertissement visible.
- [ ] 1 novice + 1 confirmé·e : « Ouverture validée », vert, **pas** d'avertissement.
- [ ] 2 confirmé·es : « Ouverture validée », vert.

### 4. Retrait d'une inscription

- [ ] Clic sur × : boîte « Retirer cette inscription ? ».
- [ ] « Annuler » : l'inscription reste.
- [ ] « OK » : la pastille disparaît, le statut est recalculé (retirer le confirmé·e d'une permanence validée → retour en orange + avertissement).
- [ ] Rechargement : l'inscription retirée n'est pas revenue.

### 5. Ajout d'une date

- [ ] « ＋ Ajouter une date » ouvre le formulaire ; un second clic le referme.
- [ ] Date vide + « Ajouter » : rien ne se passe.
- [ ] Date + intitulé vide : carte créée avec l'intitulé « Permanence ».
- [ ] Date + intitulé (`Vendredi soir`) : carte insérée à sa place chronologique, inscriptions possibles.
- [ ] Même date qu'une permanence récurrente : les **deux** cartes s'affichent, avec des inscrits séparés.
- [ ] « Annuler » ferme le formulaire.
- [ ] Rechargement : la date ajoutée est toujours là.

### 6. Filtres

- [ ] « 🔍 Filtrer » affiche les trois puces ; le bouton devient « Masquer les filtres ».
- [ ] « Validée » seule : uniquement les permanences vertes. « Non validée » seule : le complément. « Novice » seul : celles qui ont au moins un·e novice.
- [ ] Compteur : « 🔍 Masquer les filtres (2) » avec deux filtres actifs.
- [ ] Combinaison en ET : « Validée » + « Novice » = validées qui ont une novice ; « Validée » + « Non validée » = aucune carte.
- [ ] Aucun résultat : « Aucune permanence ne correspond à ces filtres. »
- [ ] Masquer le panneau garde les filtres actifs (compteur toujours affiché).

### 7. « Voir plus » et anciennes permanences

- [ ] « Voir plus » ajoute des permanences à la fin de la liste, à chaque clic, sans plafond (cliquer 10 fois de suite).
- [ ] « Afficher les anciennes permanences » ajoute ~60 jours de passé ; le bouton devient « ✓ Anciennes permanences affichées » ; un second clic les masque.
- [ ] Changer un filtre ou l'affichage des anciennes remet la liste à sa taille initiale (le « Voir plus » déjà cliqué est annulé).

### 8. Copier le lien

- [ ] « 🔗 Copier le lien » : le bouton passe à « ✓ Lien copié » (vert) ~2 s ; coller ailleurs donne l'URL de la page.

### 9. Erreurs réseau

- [ ] **Au chargement** : `make db-stop`, recharger. Nouvelle : message « Impossible de charger les permanences… » à la place de la liste. Ancienne : mode démo (écart assumé).
- [ ] **À l'écriture** : charger la page, puis `make db-stop`, tenter une inscription → alerte « L'inscription a échoué, vérifiez la connexion et réessayez. » ; idem pour l'ajout d'une date (« L'ajout a échoué… ») et le retrait (« La suppression a échoué… »). Relancer `make db-start`.

### 10. Mobile (~390 px)

- [ ] Pas de défilement horizontal.
- [ ] L'en-tête reste collé en haut au défilement.
- [ ] Tous les boutons sont utilisables au doigt, les formulaires restent lisibles.

## Résultat

Date de passage : ………  Passé par : ………

Écarts constatés (hors écarts assumés) : ………
