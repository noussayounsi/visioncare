# Architecture cible

## Vue logique
- `frontend/` : application Angular ; composants/pages, services HTTP, stores Signals, guards et interceptors.
- `backend/` : application Spring Boot ; controllers REST, DTO, services métier, repositories JPA, sécurité et intégration IA.
- PostgreSQL : persistance relationnelle.
- Flyway : versionnement des migrations SQL.
- Swagger UI : documentation et exploration de l'API.
- Docker Compose : orchestration frontend, backend et PostgreSQL.

## Flux
1. Angular envoie les requêtes HTTP au backend.
2. Spring Boot authentifie et autorise chaque opération.
3. Les services métier utilisent les repositories PostgreSQL.
4. Pour l'assistant, le backend contrôle le contexte puis appelle le fournisseur IA ; les secrets restent côté serveur.
5. Angular affiche les réponses et les erreurs avec états de chargement.

## Organisation fonctionnelle Angular suggérée
`core/` (auth, http, layout), `shared/` (ui, pipes, validators), `features/` (auth, dashboard, eye, tests, catalog, recommendations, assistant, admin).

## Organisation Spring Boot suggérée
`config/`, `security/`, `auth/`, `user/`, `brand/`, `glasses/`, `visualtest/`, `recommendation/`, `assistant/`, `common/`.

## Déploiement
Frontend construit dans une étape Node puis servi par Nginx ; backend construit en image Java ; PostgreSQL avec volume persistant ; variables sensibles dans `.env` non versionné.
