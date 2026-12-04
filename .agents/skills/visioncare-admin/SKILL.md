---
name: visioncare-admin
description: Espace d'administration VisionCare - gestion des lunettes (ajout, modification, suppression, consultation), des marques et du catalogue, tableau de statistiques, contrôle d'accès ADMIN, journal d'audit, import/export CSV, ergonomie des tableaux de données. À utiliser pour tout écran ou endpoint réservé aux administrateurs, pour les KPI et graphiques du back-office, ou pour la gestion de rôles, même si la demande dit seulement "ajoute une page admin" ou "affiche les statistiques".
---

# VisionCare — Administration

## Périmètre
1. **Lunettes** : liste paginée/triable/filtrable, création, édition, suppression (confirmation), consultation, activation du stock.
2. **Marques** : CRUD ; suppression refusée (409) si des lunettes y sont rattachées → proposer la réaffectation.
3. **Catalogue** : import/export CSV, publication/dépublication, vérification de cohérence (prix 0, image manquante, forme hors vocabulaire).
4. **Statistiques** : voir ci-dessous.
5. **Audit** : chaque écriture admin → `audit_log` (qui, quoi, avant/après).

## Règles d'accès
- Rôle `ADMIN` vérifié **dans Spring** (`/api/admin/**` + `@PreAuthorize`) ; le guard Angular n'est qu'un confort.
- Un admin ne peut pas se retirer son propre rôle ni supprimer le dernier admin.
- Toute action destructive : confirmation explicite + annulation possible 8 s (toast « Supprimé · Annuler ») via suppression logique différée, ou journal de restauration.

## Statistiques utiles (endpoint `GET /api/admin/stats?from=&to=`)
| KPI | Requête |
|---|---|
| Utilisateurs inscrits / actifs (30 j) | `count(users)`, `count(distinct user_id)` sur `test_results` |
| Tests réalisés par type et par semaine | `date_trunc('week', created_at)` groupé par `type` |
| Répartition de l'acuité indicative | histogramme par tranche (`<0.5`, `0.5–0.7`, `≥0.8`) |
| Score de confort moyen | `avg((score_json->>'total')::int)` |
| Catalogue : nombre par marque / forme / matière | `group by` |
| Prix médian par type | `percentile_cont(0.5) within group (order by price_cents)` |
| Montures les plus comparées / favorites | `favorites`, événements de comparaison |
Agréger côté SQL, **jamais d'identité** dans les statistiques de santé (seuil d'anonymat : ne pas afficher un groupe < 5 personnes).

## UX du back-office
- Tableau : colonnes triables, **filtres en chips**, sélection multiple, actions groupées (dépublier, supprimer), pagination 20/50, densité confortable, en-tête collant.
- Formulaire d'édition en tiroir latéral (garde le contexte), validation en ligne, aperçu en direct de la carte produit.
- Graphiques : barres horizontales pour catégories, ligne pour séries temporelles, **valeurs lisibles sans survol**, tableau de données accessible en alternative.
- États : vide (« Aucune monture. Ajoutez-en une ou importez un CSV. »), chargement, erreur avec réessai.

## Tests
Matrice d'accès (anonyme/USER/ADMIN) pour chaque route · suppression d'une marque utilisée → 409 · import CSV avec lignes invalides → rapport ligne par ligne sans tout rejeter · audit présent après chaque écriture.
