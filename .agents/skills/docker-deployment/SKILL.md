---
name: docker-deployment
description: Conteneurisation et déploiement de VisionCare - Dockerfiles multi-étapes pour Spring Boot (JRE 21) et Angular (Nginx), docker-compose avec PostgreSQL (pgvector), proxy Nginx avec SSE, variables d'environnement, healthchecks, sauvegardes, CI GitHub Actions, durcissement. À utiliser pour dockeriser, lancer en local, préparer la production, configurer le CI/CD ou diagnostiquer un conteneur, même pour "comment je lance tout le projet".
---

# VisionCare — Docker & déploiement

## Services
`web` (Angular servi par Nginx, proxy `/api`) · `api` (Spring Boot) · `db` (PostgreSQL 16 + pgvector) · `pgadmin` (profil `dev` seulement).
Fichiers prêts à copier : `assets/Dockerfile.api`, `assets/Dockerfile.web`, `assets/nginx.conf`, `assets/docker-compose.yml`, `assets/.env.example`, `assets/ci.yml`.

## Lancer en local
```bash
cp .env.example .env        # renseigner les secrets
docker compose up --build   # http://localhost:8080
docker compose --profile dev up   # + pgadmin
```

## Règles
- **Images minimales** : build multi-étapes, utilisateur non-root, pas de secret dans l'image.
- `HEALTHCHECK` sur `api` (`/actuator/health`) et `db` (`pg_isready`) ; `depends_on: condition: service_healthy`.
- **Nginx** : `proxy_buffering off` et `proxy_read_timeout 3600s` sur `/api/assistant/` (SSE) ; en-têtes de sécurité (CSP, X-Content-Type-Options, Referrer-Policy) ; cache long pour `/assets` hachés, aucun cache pour `index.html`.
- Variables : `SPRING_DATASOURCE_*`, `JWT_PRIVATE_KEY`, `LLM_API_KEY`, `CORS_ORIGINS`, `SPRING_PROFILES_ACTIVE`. Jamais commitées ; `.env.example` documente chacune.
- Données : volume nommé `pgdata` ; sauvegarde `pg_dump` quotidienne chiffrée, restauration testée.
- Migrations Flyway exécutées au démarrage de `api` ; une seule instance applique (verrou Flyway).

## Production
Reverse proxy TLS (Caddy/Traefik/Nginx) · domaines et CORS explicites · `docker compose` ou orchestrateur selon la charge · logs JSON collectés · alertes sur `/actuator/health` · mise à jour d'images par Dependabot/Renovate + scan (`trivy`).

## CI (`assets/ci.yml`)
Backend : tests Testcontainers → build → image. Frontend : lint, tests, build de production, budgets. E2E Playwright contre `docker compose`. Publication d'images seulement sur `main`.

## Diagnostic rapide
`docker compose logs -f api` · `docker compose exec db psql -U $POSTGRES_USER` · `curl -i localhost:8080/api/eye-parts` · `docker stats`.
