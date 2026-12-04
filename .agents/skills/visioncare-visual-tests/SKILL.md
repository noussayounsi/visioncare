---
name: visioncare-visual-tests
description: Tests visuels indicatifs de VisionCare - test de lecture de lettres (optotypes, calibration de l'écran, distance, calcul de la taille des lettres, acuité décimale), questionnaire de confort visuel (échelle de Likert, scoring, seuils, signaux d'alerte), formulations prudentes, sauvegarde et historique des résultats. À utiliser pour concevoir, coder, corriger ou tester tout ce qui concerne les tests de vue, l'acuité, le confort visuel, les résultats ou leur historique, même si la demande dit simplement "ajoute un test de vision" ou "affiche le résultat".
---

# VisionCare — Tests visuels indicatifs

## Cadre éthique (à respecter dans chaque écran)
- **Jamais de diagnostic.** Vocabulaire : « résultat indicatif », « peut suggérer », « parlez-en à un professionnel ».
- Mention permanente : « Ce test ne remplace pas un examen réalisé par un ophtalmologiste ou un opticien. »
- **Signaux d'alerte** (perte brutale de vision, éclairs lumineux, voile noir, douleur oculaire intense, vision double soudaine) → message prioritaire « Consultez rapidement un professionnel ou les urgences », affiché *avant* tout score, sur fond sobre (pas de rouge criard).

## Test 1 — Lecture de lettres
### Calibration
L'utilisateur ajuste un rectangle jusqu'à la largeur d'une carte bancaire (85,60 mm) → `pxPerMm = largeur_px / 85.6`. Valeur par défaut 3.78 (96 dpi). Stocker `pxPerMm` dans le profil appareil.

### Taille des optotypes
Un optotype 1.0 (20/20) sous-tend 5 minutes d'arc. Hauteur en mm pour une acuité décimale `a` à la distance `d` (mètres) :
```
h_mm = 2 * d * 1000 * tan(2.5′) / a  ≈ 1.4544 * d / a
h_px = h_mm * pxPerMm
font_size_px ≈ h_px / 0.72      // hauteur de capitale ≈ 72 % du corps
```
Script de vérification : `scripts/optotype_sizes.py`. Distances proposées : 1, 2, 3 m (défaut 2 m, rappel de reculer).

### Déroulé
8 lignes d'acuité croissante (0.1, 0.2, 0.3, 0.4, 0.5, 0.7, 0.8, 1.0), 5 lettres Sloan par ligne (`C D H K N O R S V Z`), tirage sans répétition adjacente, **graine reproductible** (`seed`) pour les tests. Un œil à la fois (droit, gauche, les deux) — consigne « couvrez l'autre œil sans appuyer ».
**Règle de réussite d'une ligne : ≥ 3/5 lettres correctes.** Acuité indicative = dernière ligne réussie *avant* le premier échec ; si la ligne 1 échoue → < 0.1.
Saisie : champ texte insensible à la casse, espaces ignorés, validation avec Entrée.

### Interprétation (indicative)
| Acuité | Message |
|---|---|
| ≥ 0.8 | « Votre résultat est dans la plage attendue. » |
| 0.5 – 0.7 | « Une légère gêne est possible. Un contrôle peut être utile si vous ressentez de la fatigue. » |
| < 0.5 | « Nous vous conseillons un contrôle par un professionnel de la vue. » |
Différence ≥ 2 lignes entre les deux yeux → suggérer un contrôle.

## Test 2 — Questionnaire de confort visuel
6 questions, réponses 0 (jamais) · 1 (parfois) · 2 (souvent) · 3 (très souvent) : fatigue en fin de journée, maux de tête après écran, yeux secs/qui piquent, vision floue de près, vision floue de loin, éblouissement/gêne la nuit.
Score 0–18 → **0–5** confort satisfaisant · **6–11** gêne modérée · **12–18** gêne marquée. Afficher les 2 items les plus élevés avec un conseil concret (règle 20-20-20, éclairage, pauses, hydratation) puis le renvoi vers un professionnel si ≥ 6.
Question de sécurité séparée (oui/non) sur les signaux d'alerte, évaluée en premier.

## Persistance & historique
`TestResult { id, user_id, type (LETTERS|COMFORT), eye (RIGHT|LEFT|BOTH|null), score_json, summary_key, created_at }`. Ne stocker que le nécessaire ; `DELETE /api/me/test-results` pour effacer. Historique : liste triée par date, mini-courbe d'évolution de l'acuité, export CSV. Les clés de message (`summary_key`) plutôt que le texte, pour traduire/mettre à jour sans migration.

## Tests automatisés
- Calcul des tailles (valeurs de `optotype_sizes.py`) ± 1 px.
- Règle ≥ 3/5 et cas « ligne 1 ratée ».
- Même graine → même séquence de lettres.
- Les signaux d'alerte court-circuitent l'affichage du score.
- Axe a11y : consigne, résultat en `aria-live="polite"`, aucune information portée par la couleur seule.
