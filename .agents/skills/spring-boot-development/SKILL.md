---
name: spring-boot-development
description: Backend Spring Boot 3 / Java 21 de VisionCare - API REST, sécurité JWT avec rôles USER/ADMIN et refresh rotatif, entités JPA, filtres dynamiques par Specification, pagination, erreurs RFC 7807, OpenAPI, administration (CRUD lunettes et marques, statistiques anonymisées, audit), endpoint SSE pour l'assistant. À utiliser pour créer ou modifier un endpoint, un service, la sécurité, un DTO ou l'espace admin côté serveur, même pour "protège cette route" ou "ajoute l'API des tests".
---

# VisionCare — Spring Boot

## Structure par fonctionnalité
```
com.visioncare: auth · user · eye · tests · catalog · reco · assistant · admin · common (ApiError, handler, audit)
```
Un package n'accède aux repositories d'un autre que via son service.

## Endpoints v1
| Domaine | Routes | Accès |
|---|---|---|
| Auth | `POST /api/auth/register · login · refresh · logout` | public |
| Profil | `GET/PUT/DELETE /api/me` | USER |
| Œil | `GET /api/eye-parts` | public |
| Tests | `POST/GET /api/tests/results` · `DELETE /api/me/test-results` | USER |
| Catalogue | `GET /api/glasses` · `/{id}` · `/facets` · `/compare?ids=` | public |
| Reco | `POST /api/recommendations` | USER |
| Assistant | `POST /api/assistant/chat` (SSE) | USER |
| Admin | `/api/admin/glasses` · `/brands` CRUD · `GET /api/admin/stats` | ADMIN |

## Sécurité (résumé)
Stateless · Argon2 · JWT 15 min + refresh rotatif haché · `/api/admin/**` + `@PreAuthorize` (double verrou) · ressources utilisateur filtrées par `sub` du jeton, jamais par paramètre · Bean Validation partout · Bucket4j sur `/auth/*` et `/assistant/*` · secrets en variables d'environnement. Code complet : `references/security-and-jwt.md`.

## Filtres
`GlassesSpecs.from(filter)` compose des `Specification` (type, formes, couleurs, matières, marques, prix, texte). ET entre catégories, OU dans une catégorie. `@EntityGraph` contre les N+1, `size ≤ 48`. Facettes : compter en ignorant le filtre de la facette.

## Erreurs
`ProblemDetail` (RFC 7807), `detail` en français actionnable, `errors[]` par champ : 400 · 401 · 403 · 404 · 409 (email pris, marque utilisée) · 429.

## Administration
CRUD, audit de chaque écriture, statistiques agrégées en SQL avec seuil d'anonymat (groupe < 5 masqué), impossible de supprimer le dernier admin. → `references/admin.md`.

## Qualité
Tests : skill `testing`. Observabilité : Actuator protégé, logs JSON avec `traceId`. Livraison : skill `docker-deployment`.
