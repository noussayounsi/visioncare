---
name: visioncare-orchestrator
description: Chef d'orchestre du projet VisionCare (application web de sensibilisation à la santé visuelle - Angular, Spring Boot, PostgreSQL). À utiliser dès que la demande concerne VisionCare, quel que soit le module (authentification, tableau de bord, œil 3D, tests visuels, catalogue de lunettes, recommandation, assistant IA, administration), pour planifier une fonctionnalité, découper le travail, choisir le bon skill spécialisé et vérifier la définition de "terminé". Utiliser aussi quand l'utilisateur dit "continue le projet", "ajoute une fonctionnalité", "revois l'architecture" ou "fais une revue" sur cette application, même sans nommer le module.
---

# VisionCare — Orchestrateur

## Produit
VisionCare sensibilise à la santé visuelle et aide à choisir des lunettes. **Ce n'est pas un dispositif médical** : tout résultat de test est *indicatif*.

Stack : **Angular 18+** (standalone, signals) · **Spring Boot / Java (version à verrouiller selon l'environnement de cours)** · **PostgreSQL 16** · **Three.js** (œil 3D) · **LLM** derrière le backend (jamais appelé depuis le navigateur).

## Carte des modules → skills

| Besoin | Skill à charger |
|---|---|
| Couleurs, typo, composants, motion, accessibilité | `visioncare-design-system` |
| Architecture Angular, routes, état, formulaires, perf | `visioncare-angular-frontend` |
| Modèle 3D de l'œil, interactions, pédagogie | `visioncare-eye-3d` |
| Test des lettres, questionnaire, scoring, historique | `visioncare-visual-tests` |
| Catalogue, filtres, comparaison, recommandation | `visioncare-catalog-reco` |
| Chat IA, RAG, outils, garde-fous | `visioncare-ai-assistant` |
| API REST, sécurité JWT, JPA, Flyway, tests | `visioncare-springboot-backend` |
| CRUD lunettes/marques, statistiques, audit | `visioncare-admin` |

Une fonctionnalité touche souvent plusieurs skills : charge-les **tous** avant de coder.

## Workflow standard d'une fonctionnalité
1. **Spécifier** en 5 lignes : acteur, déclencheur, résultat, cas d'erreur, rôle requis.
2. **Contrat d'API d'abord** (OpenAPI) : routes, DTO, codes d'erreur, pagination.
3. **Backend** : migration Flyway → entité → repository → service → contrôleur → tests.
4. **Frontend** : modèle TS typé → service → store (signals) → composants → états vide/chargement/erreur.
5. **Qualité** : tests unitaires + 1 test e2e du parcours, audit a11y, revue sécurité.
6. **Documenter** : mettre à jour `docs/` et le CHANGELOG.

## Conventions transverses
- **UI en français**, code/identifiants/JSON en anglais. Dates ISO côté API, localisées côté UI (`fr-FR`).
- Monnaie configurable (`environment.currency`), montants en centimes côté base (`price_cents`).
- Aucune donnée de santé dans les logs. Résultats de tests rattachés à `user_id`, supprimables (RGPD).
- Toute phrase de résultat contient : « Résultat indicatif — ne remplace pas un examen par un professionnel de la vue ».
- Les messages d'erreur disent *quoi* et *comment corriger*, sans s'excuser.

## Définition de "terminé"
- [ ] Parcours fonctionnel avec états vide / chargement / erreur
- [ ] Rôles vérifiés **côté serveur** (pas seulement masqués dans l'UI)
- [ ] Responsive 360 px → 1440 px, pas de scroll horizontal
- [ ] Navigation clavier + focus visible + contrastes AA
- [ ] `prefers-reduced-motion` respecté
- [ ] Tests verts, aucune requête N+1, pagination sur les listes
- [ ] Avertissement « indicatif » présent là où il faut

## Revue d'une capture d'écran / d'un existant
Lister d'abord les défauts visibles (débordements, boutons qui passent sur 2 lignes, éléments décoratifs qui chevauchent le texte, absence d'états hover/focus), puis corriger dans l'ordre : mise en page → cohérence des tokens → interactions → animation.

## Exigences académiques à ne pas oublier
Toujours vérifier `docs/checklist-professeur.md`. Démontrer explicitement `@Input()` et `@Output()` dans au moins un composant, même si le projet utilise aussi les APIs modernes `input()` / `output()`.
