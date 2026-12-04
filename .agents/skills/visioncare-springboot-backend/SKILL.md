---
name: visioncare-springboot-backend
description: Backend Spring Boot 3 / Java 21 / PostgreSQL de VisionCare - API REST, sécurité JWT avec rôles USER/ADMIN, entités JPA, migrations Flyway, filtres dynamiques par Specification, pagination, gestion d'erreurs RFC 7807, OpenAPI, tests avec Testcontainers, configuration et déploiement Docker. À utiliser pour créer ou modifier des endpoints, le schéma SQL, l'authentification, les DTO, les services ou les tests côté serveur VisionCare, y compris pour des demandes courtes comme "ajoute l'endpoint des tests" ou "protège cette route".
---

# VisionCare — Backend Spring Boot

## Structure (modulith par fonctionnalité)
```
com.visioncare
  auth/      AuthController, AuthService, JwtService, RefreshToken
  user/      User, Role, ProfileController
  eye/       EyePartController            (lecture du contenu pédagogique)
  tests/     TestResult, TestResultController, ScoringService
  catalog/   Glasses, Brand, GlassesSpecs, CatalogController, CompareController
  reco/      RecommendationService, RecommendationController
  assistant/ AssistantController, Orchestrator, LlmClient, tools/
  admin/     AdminGlassesController, AdminBrandController, StatsController
  common/    ApiError, GlobalExceptionHandler, PageResponse, AuditAspect
```
Règle : un package n'accède aux *repositories* d'un autre que via son *service*.

## Endpoints (v1)
| Domaine | Routes | Accès |
|---|---|---|
| Auth | `POST /api/auth/register · login · refresh · logout` | public |
| Profil | `GET/PUT /api/me` · `DELETE /api/me` | USER |
| Œil | `GET /api/eye-parts` | public |
| Tests | `POST /api/tests/results` · `GET /api/tests/results?page=` · `DELETE /api/me/test-results` | USER |
| Catalogue | `GET /api/glasses` (filtres) · `GET /api/glasses/{id}` · `GET /api/glasses/facets` · `GET /api/glasses/compare?ids=a,b,c` | public |
| Reco | `POST /api/recommendations` | USER |
| Assistant | `POST /api/assistant/chat` (SSE) | USER |
| Admin | `/api/admin/glasses` CRUD · `/api/admin/brands` CRUD · `GET /api/admin/stats` | ADMIN |

## Sécurité
- `SecurityFilterChain` stateless ; mots de passe **Argon2** (`Argon2PasswordEncoder`) ou BCrypt coût ≥ 12.
- JWT d'accès court (15 min) + refresh rotatif (7 j) stocké **haché** en base, cookie `HttpOnly; Secure; SameSite=Strict`.
- Autorisation par rôle : `@PreAuthorize("hasRole('ADMIN')")` + règle d'URL `/api/admin/**` (double verrou). Ressources de l'utilisateur : toujours filtrées par `user_id` du token, jamais d'un paramètre.
- CORS : origines explicites par profil ; CSRF désactivé uniquement si pas de cookie d'auth sur les routes mutantes (sinon double-submit token).
- Validation Bean Validation sur chaque DTO ; limites de taille ; Bucket4j sur `/auth/*` et `/assistant/*`.
- Secrets via variables d'environnement, jamais dans `application.yml`.

## Données
Schéma de départ : `assets/V1__init.sql` (Flyway). Montants en TND avec NUMERIC(12,3) (le dinar tunisien est subdivisé en millimes). `created_at/updated_at` automatiques. Index pour filtres et recherche plein texte `french`. Suppressions de compte : cascade sur résultats de tests, anonymisation des journaux.

## Filtres dynamiques
```java
public final class GlassesSpecs {
  public static Specification<Glasses> from(GlassesFilter f) {
    return Specification.where(eq("type", f.type()))
      .and(in("shape", f.shapes())).and(in("color", f.colors())).and(in("material", f.materials()))
      .and(brandIn(f.brands())).and(priceBetween(f.minPriceTnd(), f.maxPriceTnd())).and(textLike(f.q()));
  }
}
```
Éviter N+1 : `@EntityGraph(attributePaths="brand")`, projections pour les listes, `size ≤ 48`.

## Erreurs : RFC 7807
`ProblemDetail` avec `type`, `title`, `detail` en français actionnable, `errors[]` par champ. 400 validation · 401 non authentifié · 403 rôle · 404 · 409 conflit (email pris) · 429 limite.

## Tests
- **Testcontainers PostgreSQL** (pas de H2) pour repositories et Specifications.
- `@WebMvcTest` + `spring-security-test` : chaque route × chaque rôle (matrice 401/403/200).
- Contrat : OpenAPI généré par springdoc, comparé en CI (détection de rupture).
- ArchUnit : les packages respectent les dépendances.

## Observabilité & déploiement
Actuator (`health`, `metrics`) protégé · logs JSON avec `traceId` · Dockerfile multi-étape (JRE 21 jlink) · `docker-compose` : `api`, `postgres`, `pgadmin` (dev) · profils `dev`, `test`, `prod`.
Plus de détail : `references/security-and-jwt.md`.
