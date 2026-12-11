# VisionCare

Application universitaire full-stack de sensibilisation au confort visuel et d’aide au choix de lunettes.

## Stack
- Angular standalone / TypeScript / Signals / Reactive Forms
- Spring Boot 3 / Java 21 / Spring Data JPA / Spring Security
- PostgreSQL 17 + migrations Flyway
- REST API documentée avec Swagger UI
- Docker Compose

## Lancer avec Docker
1. Copier `.env.example` vers `.env`.
2. Modifier obligatoirement les mots de passe de base de données et d’administration.
3. Depuis la racine du projet :

```powershell
docker compose up --build -d
docker compose ps
```

Accès :
- Frontend : http://localhost:4200
- API : http://localhost:8081/api
- Swagger UI : http://localhost:8081/swagger
- OpenAPI JSON : http://localhost:8081/v3/api-docs

Les migrations Flyway créent le schéma, les tests indicatifs, les marques et le catalogue de démonstration. Les migrations s’exécutent automatiquement au premier démarrage et à chaque nouvelle version.

## Compte administrateur initial
Le backend crée le compte administrateur au démarrage s’il n’existe pas, avec `VISIONCARE_ADMIN_EMAIL` (par défaut `admin@visioncare.tn`) et `VISIONCARE_ADMIN_PASSWORD`.
Il n’y a pas de mot de passe par défaut : si `VISIONCARE_ADMIN_PASSWORD` est vide, fait moins de 12 caractères ou reprend un ancien exemple publié, l’application démarre sans compte administrateur et l’indique dans les journaux.

Pour activer le fournisseur IA réel, renseigner `VISIONCARE_AI_API_KEY` dans `.env` ; sans clé, l’assistant utilise sa base de connaissances locale. La clé reste côté backend.

Définir `VISIONCARE_ADMIN_EMAIL` et `VISIONCARE_ADMIN_PASSWORD` dans `.env` avant le premier démarrage. Le compte existant n’est jamais modifié ensuite. La base PostgreSQL n’est publiée que sur `127.0.0.1` (port 5433).

## Lancer sans Docker
Prérequis : Node.js 24.15 ou supérieur (Angular CLI 22), Java 21 et PostgreSQL.
- Backend : `cd backend; .\mvnw.cmd spring-boot:run`
- Frontend : `cd frontend; npm ci; npm start`
Le proxy Angular redirige `/api` vers `http://localhost:8081` (le port 8080 est souvent pris par Oracle XML DB sous Windows) : lancer le backend avec `$env:SERVER_PORT=8081`.

## API principales
| Méthode | Endpoint | Usage |
|---|---|---|
| GET/POST/PUT/DELETE | `/api/glasses` | CRUD des lunettes |
| GET/POST/PUT/DELETE | `/api/brands` | CRUD des marques |
| GET/POST/PUT/DELETE | `/api/admin/test-attempts` | CRUD des résultats de tests (ADMIN) |
| GET | `/api/admin/test-attempts/users` | Comptes proposés dans le formulaire (ADMIN) |
| GET | `/api/eye-parts` | Structures de l’œil (vue éclatée) |
| POST | `/api/recommendations` | Classement explicable |
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| GET | `/api/auth/me` | Session courante |
| POST | `/api/auth/logout` | Déconnexion |
| POST | `/api/tests/attempts` | Enregistrer un résultat indicatif |
| GET/DELETE | `/api/tests/history` | Consulter / effacer son historique |
| PUT | `/api/auth/me` | Modifier son profil |
| GET | `/api/admin/stats` | Statistiques (ADMIN) |
| POST | `/api/ai/chat` | Assistant pédagogique |

## Swagger UI
Chaque endpoint est documenté (description, paramètres, corps de requête, codes de réponse).

![Swagger UI de VisionCare](docs/swagger-ui.png)


## Principes Angular couverts
| Exigence | Où le trouver |
|---|---|
| Composants `@Input` / `@Output` | `shared/components/glass-card` (entrées `glass`, `compared` ; sorties `open`, `compareChange`), `shared/components/modal` |
| `@if` / `@for` | tous les templates (ex. `features/catalog/catalog.component.ts`) |
| Pipes personnalisés | `shared/pipes/tnd.pipe.ts`, `label.pipe.ts`, `trusted-html.pipe.ts` |
| Services et injection | `core/services/*` (`GlassesService`, `CompareService`, `TestHistoryService`, `ToastService`, `AuthService`) |
| Routage avec paramètre | `/catalogue/:id` (`features/catalog/glass-detail.component.ts`) |
| Formulaires réactifs + validateur personnalisé | `budgetRangeValidator` (recommandation), `positivePrice` (admin), login, profil |
| HttpClient, CRUD complet | lunettes, marques et résultats de tests dans `features/admin` (trois entités) |
| Signals | état des services et des pages (`signal`, `computed`, `effect`) |
| Tests unitaires | `glasses.service.spec.ts`, `recommendation.component.spec.ts`, `app.spec.ts`, `error.interceptor.spec.ts` |
| Bonus : Guards | `core/guards/auth.guard.ts` (connexion, rôle ADMIN) |
| Bonus : Interceptor | `core/interceptors/error.interceptor.ts` (cookie de session, 401, serveur injoignable) |

## Santé et limites
Les tests sont éducatifs et indicatifs : ils ne fournissent ni diagnostic, ni prescription, ni mesure clinique d’acuité. Les recommandations portent sur le style et le budget, pas sur une correction optique. En cas de gêne visuelle, consulter un professionnel de la vue.

## Structure
- `frontend/` : application Angular
- `backend/` : API Spring Boot
- `docs/` : spécifications, architecture, modèle relationnel et checklist
- `rapport/` : rapport PDF
- `presentation/` : support de soutenance
- `.agents/skills/` : Skills de développement préexistants, conservés sans modification

## Sources externes
- Polices DM Sans et Sora : Google Fonts (licence SIL Open Font License).
- Documentation OpenAPI : springdoc-openapi.
- Méthode de calcul de la taille des lettres (test de lecture) : principe des optotypes de Sloan (5 minutes d’arc à l’acuité 1,0).
- Maquette visuelle : `docs/reference/VisionCare-modele-HTML.html`.
