# Docker deployment skill

- Inspecter les ports, versions et configurations existants avant de modifier Docker.
- Frontend : build multi-stage avec Node puis serveur Nginx.
- Backend : image Java appropriée à la version réellement utilisée.
- PostgreSQL : volume persistant, variables d'environnement et healthcheck.
- Utiliser le nom de service Docker comme hôte DB depuis le backend (ex. `db`), pas `localhost`.
- Ajouter `.dockerignore` pour chaque contexte de build pertinent.
- Ne jamais inclure de secrets dans les images ou le dépôt.
- Valider avec `docker compose config`, puis `docker compose up --build`.
- Vérifier les logs, le healthcheck, l'API et le frontend ; ne pas affirmer que le déploiement fonctionne sans test.
