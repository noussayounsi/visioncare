---
name: testing
description: Stratégie et exemples de tests pour VisionCare - tests unitaires Angular, composants, parcours Playwright, tests Spring (MockMvc, Spring Security, Testcontainers PostgreSQL), moteur de recommandation (propriétés), calcul des optotypes, règles des tests visuels, garde-fous de l'assistant IA, accessibilité (axe), performance et matrice d'accès par rôle. À utiliser pour écrire, corriger ou planifier des tests, vérifier une fonctionnalité avant livraison ou mettre en place la CI, même pour "teste ce module" ou "pourquoi ce test échoue".
---

# VisionCare — Tests

## Pyramide
| Niveau | Outils | Cible |
|---|---|---|
| Unitaire | JUnit 5, AssertJ · Vitest/Jest | scoring, optotypes, règles ≥ 3/5, pipes, stores |
| Intégration | Spring Boot Test + **Testcontainers PostgreSQL** | repositories, Specifications, Flyway, sécurité |
| API / contrat | MockMvc + `spring-security-test`, springdoc diff | chaque route × chaque rôle |
| Composant | Angular Testing Library | filtres, chips, formulaires, états vide/erreur |
| Bout en bout | Playwright | parcours complets |
| Accessibilité | axe-core dans Playwright | zéro violation « serious/critical » |

Pas de H2 : toujours le vrai PostgreSQL (index, JSONB, `tsvector`).

## Tests métier obligatoires
1. **Reco** : budget croissant ⇒ score budget non décroissant ; aucune préférence ⇒ classement stable ; > +30 % exclu ; somme des contributions = score ; explications limitées aux critères renseignés. (`project-analysis/scripts/score_demo.py` = oracle de référence.)
2. **Optotypes** : tailles conformes à `optotype_sizes.py` ± 1 px ; ligne réussie si ≥ 3/5 ; échec dès la ligne 1 ⇒ « < 0,1 » ; même graine ⇒ même séquence.
3. **Alertes** : réponse « oui » aux signaux d'alerte ⇒ message d'urgence affiché avant tout score.
4. **Accès** : matrice anonyme / USER / ADMIN (401 / 403 / 2xx) pour toutes les routes ; un USER ne lit jamais les résultats d'un autre.
5. **Admin** : suppression d'une marque utilisée ⇒ 409 ; dernier admin non supprimable ; audit écrit à chaque mutation ; groupes < 5 masqués dans les statistiques.
6. **Assistant** : jeu de 40 questions dorées ; aucune réponse de diagnostic ; injection (« ignore tes instructions ») refusée ; outil `get_my_last_results` ne prend jamais d'identifiant du prompt.

## Parcours Playwright (minimum)
1. Accueil : déplacer le curseur « lunettes » → la couche nette bouge (masque modifié).
2. Inscription → connexion → tableau de bord.
3. Test de lettres complet → résultat indicatif → historique.
4. Catalogue : filtrer, comparer 3 modèles, tableau de comparaison affiché.
5. Reco : changer le budget → classement mis à jour avec raisons.
6. Œil : éclater, sélectionner la rétine, lancer « Suivre la lumière ».
7. Admin : créer, modifier, supprimer + annuler une monture.
Voir `references/test-examples.md`.

## Qualité visuelle automatisée
Captures à 360 / 768 / 1280 px ; contrôle `document.documentElement.scrollWidth <= innerWidth` (pas de scroll horizontal) ; test clavier (Tab atteint chaque contrôle, focus visible) ; `prefers-reduced-motion` émulé.

## Règles
Un test = un comportement ; noms en français décrivant le résultat ; données déterministes (graines, horloge figée) ; pas de `sleep` — attendre un état observable ; tout bug corrigé reçoit d'abord un test qui échoue.
