---
name: visioncare-catalog-reco
description: Catalogue de lunettes (vue et soleil) et moteur de recommandation personnalisée pour VisionCare - modèle de données, recherche et filtres à facettes (prix, marque, forme, couleur, matière), fiche détaillée, comparaison de modèles, score de compatibilité pondéré selon budget et préférences, explication des recommandations, tests du moteur. À utiliser pour toute tâche touchant aux lunettes, au classement, au budget, aux préférences, à la comparaison ou aux suggestions de produits, y compris quand l'utilisateur dit seulement "trie les montures" ou "propose-moi des lunettes".
---

# VisionCare — Catalogue & Recommandation

## Modèle `Glasses`
`id, name, brand, type (vue|soleil), shape, color, material, price_tnd, styles[], description, image_url, in_stock`.
Vocabulaires fermés (enums + table de référence) : **formes** ronde, ovale, carrée, rectangulaire, papillon, aviateur · **matières** acétate, bio-acétate, métal, titane · **styles** classique, moderne, audacieux, minimaliste, sportif. Jeu de données de test : `references/glasses.seed.json`.

## Recherche & filtres
- Filtres combinables ; **ET entre catégories, OU au sein d'une catégorie** (marques A ou B, ET forme ronde).
- **Facettes avec compteurs** recalculés à partir du résultat courant *sans* le filtre de la facette (sinon les autres options disparaissent).
- Tri : pertinence, prix ↑/↓, nouveautés. Pagination serveur (`page,size≤48`).
- Backend : `JpaSpecificationExecutor` + `Specification` composables ; index sur `(type, price_tnd)`, `brand_id`, GIN `to_tsvector('french', name||' '||description)` pour le texte.
- URL ↔ filtres (partageable). Voir skill Angular.

## Comparaison
Max **3** modèles. Tableau aligné : prix, forme, matière, couleur, styles, poids, largeur verre/pont/branche. Surligner la meilleure valeur par ligne (prix le plus bas, matière la plus légère) ; différences mises en avant, valeurs identiques estompées. Tiroir persistant entre pages.

## Recommandation — algorithme
Score 0–100 = somme pondérée de critères **normalisés 0–1** :

| Critère | Poids | Règle |
|---|---|---|
| Budget | 30 | 1 si ≤ budget ; décroît linéairement jusqu'à 0 à +30 % ; **exclu** au-delà de +30 % |
| Forme | 25 | 1 si dans les formes choisies ; 0 sinon (neutre .5 si aucune préférence) |
| Couleur | 15 | idem |
| Matière | 15 | idem |
| Marque | 10 | idem |
| Style | 5 | part des styles choisis présents dans `styles` |

- Critère sans préférence → **neutre 0.5** (pas de pénalité, pas de bonus) ; les poids sont renormalisés.
- Départage : plus proche du budget, puis ordre alphabétique (déterministe).
- **Explication** générée à partir des contributions : afficher 2–3 raisons positives (« Forme ronde comme demandé », « 20 € sous votre budget ») et au plus 1 compromis (« Couleur différente de votre choix »). Jamais de texte vague.
- Démarrage à froid : sans préférence, classer par popularité puis prix.
- Détails, formules, cas limites : `references/scoring.md`. Implémentation de référence : `scripts/score_demo.py` (`python scripts/score_demo.py --budget 150 --shapes ronde --materials titane`).

## Tests obligatoires du moteur
1. Monotonie : augmenter le budget ne diminue jamais le score budget.
2. Aucune préférence → classement stable et identique à chaque appel.
3. Une monture hors budget (+30 %) n'apparaît jamais.
4. Somme des contributions = score affiché (arrondi cohérent).
5. Les explications ne citent que des critères réellement renseignés.

## UX
Budget : curseur + saisie numérique synchronisés. Préférences : chips `aria-pressed`. Résultat : barre de compatibilité + bouton « Pourquoi ce choix ? ». Résultats qui se recalculent en direct à chaque changement.
