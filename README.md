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
- Swagger UI : http://localhost:8081/swagger-ui.html
- OpenAPI JSON : http://localhost:8081/v3/api-docs

Les migrations Flyway créent le schéma, les tests indicatifs, les marques et le catalogue de démonstration. Les migrations s’exécutent automatiquement au premier démarrage et à chaque nouvelle version.

## Compte administrateur initial
Le backend crée le compte administrateur au démarrage s’il n’existe pas :
- E-mail : `admin@visioncare.tn`
- Mot de passe initial : `ChangeMe_Admin_2026!`

Pour activer le fournisseur IA réel, renseigner `VISIONCARE_AI_API_KEY` dans `.env` ; sans clé, l’assistant utilise sa base de connaissances locale. La clé reste côté backend.

Ces valeurs sont des valeurs de démonstration. Définir `VISIONCARE_ADMIN_EMAIL` et `VISIONCARE_ADMIN_PASSWORD` dans `.env` avant le premier démarrage et changer le mot de passe en environnement réel.

## Lancer sans Docker
Prérequis : Node.js 24.15 ou supérieur (Angular CLI 22), Java 21 et PostgreSQL.
- Backend : `cd backend; .\mvnw.cmd spring-boot:run`
- Frontend : `cd frontend; npm ci; npm start`
Le proxy Angular redirige `/api` vers `http://localhost:8080`.

## API principales
| Méthode | Endpoint | Usage |
|---|---|---|
| GET/POST/PUT/DELETE | `/api/glasses` | CRUD des lunettes |
| GET/POST/PUT/DELETE | `/api/brands` | CRUD des marques |
| POST | `/api/recommendations` | Classement explicable |
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| GET | `/api/auth/me` | Session courante |
| POST | `/api/auth/logout` | Déconnexion |
| POST | `/api/tests/attempts` | Enregistrer un résultat indicatif |
| GET | `/api/tests/history` | Historique utilisateur |
| POST | `/api/ai/chat` | Assistant pédagogique |

## Santé et limites
Les tests sont éducatifs et indicatifs : ils ne fournissent ni diagnostic, ni prescription, ni mesure clinique d’acuité. Les recommandations portent sur le style et le budget, pas sur une correction optique. En cas de gêne visuelle, consulter un professionnel de la vue.

## Structure
- `frontend/` : application Angular
- `backend/` : API Spring Boot
- `docs/` : spécifications, architecture, modèle relationnel et checklist
- `.agents/skills/` : Skills de développement préexistants, conservés sans modification
