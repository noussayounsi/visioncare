# Scoring VisionCare — détails

## Formules
Soit `B` le budget (centimes), `p` le prix.
- `budget_score = 1` si `p ≤ B`
- `budget_score = 1 - (p - B) / (0.30 * B)` si `B < p ≤ 1.3B`
- exclu si `p > 1.3B`

Critères catégoriels (forme, couleur, matière, marque) : `1` si valeur ∈ choix, `0` sinon, `0.5` si aucun choix.
Style : `|styles ∩ choix| / |choix|`, `0.5` si aucun choix.

Poids effectifs : tous les critères comptent ; un critère « sans préférence » vaut 0.5 pour ne pas biaiser.
`score = round(100 * Σ(w_i * s_i) / Σ(w_i))`.

## Cas limites
- Budget non renseigné → critère budget neutre (0.5) et aucun filtre d'exclusion.
- Budget = 0 → traiter comme non renseigné et le signaler dans l'UI.
- Plusieurs marques identiques en tête → diversifier : pas plus de 2 montures d'une même marque dans le top 5 (option `diversify=true`).
- Stock épuisé → rétrogradé de 10 points, expliqué (« Actuellement indisponible »).

## Explications
Pour chaque critère : `contribution_i = w_i * s_i`. Trier les contributions décroissantes ; prendre les 2–3 premières avec `s_i ≥ 0.9` comme « raisons », la plus faible avec `s_i ≤ 0.1` (et préférence renseignée) comme « compromis ». Modèles de phrases dans `scripts/score_demo.py`.

## Évolution (v2)
Apprentissage léger : pondération personnalisée à partir des favoris et comparaisons de l'utilisateur ; toujours garder les poids visibles et modifiables (transparence).
