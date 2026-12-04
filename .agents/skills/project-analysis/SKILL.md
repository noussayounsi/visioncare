---
name: project-analysis
description: Analyse, cadrage et pilotage du projet VisionCare (application web de sensibilisation à la santé visuelle - Angular, Spring Boot, PostgreSQL). À utiliser en premier pour toute demande sur VisionCare - comprendre le périmètre, découper une fonctionnalité, choisir quel autre skill appliquer, écrire une spécification, estimer, relire une capture d'écran ou un existant, définir "terminé" - et pour les règles métier des tests visuels (optotypes, questionnaire, seuils) et de la recommandation de lunettes (score pondéré), même si l'utilisateur dit seulement "continue le projet" ou "ajoute une fonctionnalité".
---

# VisionCare — Analyse & pilotage

## Produit
Sensibilisation à la santé visuelle + aide au choix de lunettes. **Pas un dispositif médical** : tout résultat est *indicatif*.
Stack : Angular 18+ (standalone, signals) · Spring Boot 3.3 / Java 21 · PostgreSQL 16 · LLM derrière le backend · Docker.

## Modules (8) et skills associés
| Module | Skills à charger |
|---|---|
| 1 Authentification, profil, rôles | `spring-boot-development`, `angular-development`, `database-design` |
| 2 Tableau de bord | `angular-development` |
| 3 Anatomie de l'œil (vue éclatée) | `angular-development` (réf. `eye-exploded.md`) |
| 4 Tests visuels | **ce skill** (réf. `visual-tests.md`), `angular-development`, `testing` |
| 5 Catalogue de lunettes | **ce skill** (réf. `catalog-reco.md`), `database-design` |
| 6 Recommandation | **ce skill** (réf. `scoring.md`, `scripts/score_demo.py`), `testing` |
| 7 Assistant IA | `ai-agent-development` |
| 8 Administration | `spring-boot-development` (réf. `admin.md`), `database-design` |
| Livraison | `docker-deployment`, `testing` |

## Workflow d'une fonctionnalité
1. **Analyser** : acteur, déclencheur, résultat, erreurs, rôle requis, données touchées (5 lignes).
2. **Contrat d'API** (OpenAPI) avant le code.
3. **Base** : migration Flyway (`database-design`).
4. **Backend** : entité → repository → service → contrôleur (`spring-boot-development`).
5. **Frontend** : modèle → service → store → composants avec états vide/chargement/erreur (`angular-development`).
6. **Tests** : unitaires + un parcours bout en bout (`testing`).
7. **Livraison** : image Docker, variables d'environnement documentées (`docker-deployment`).

## Conventions
UI en français, code et JSON en anglais · dates ISO côté API · montants en centimes · aucun diagnostic · aucune donnée de santé dans les logs · résultats supprimables (RGPD) · message d'erreur = quoi + comment corriger.

## Définition de « terminé »
- [ ] États vide / chargement / erreur
- [ ] Rôles vérifiés côté serveur
- [ ] 360 → 1440 px sans scroll horizontal ; clavier + focus visible ; contrastes AA
- [ ] `prefers-reduced-motion` respecté
- [ ] Tests verts ; pas de N+1 ; listes paginées
- [ ] Avertissement « indicatif » là où il faut

## Relire une capture ou un existant
Lister les défauts visibles (débordements, boutons sur deux lignes, éléments décoratifs qui chevauchent le texte, absence de focus), corriger dans l'ordre : mise en page → tokens → interactions → animation.

## Références
- `references/visual-tests.md` : lettres calibrées, questionnaire, alertes, historique
- `references/catalog-reco.md` + `references/scoring.md` : filtres à facettes, comparaison, score
- `references/glasses.seed.json` : jeu de données de test
- `scripts/optotype_sizes.py`, `scripts/score_demo.py` : calculs de référence exécutables
