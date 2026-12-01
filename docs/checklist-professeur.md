# Checklist de conformité — exigences du professeur

À mettre à jour au fur et à mesure. Une exigence n'est considérée comme terminée que si elle est
implémentée, testée et démontrable.

## Angular
- [ ] Composants réutilisables.
- [ ] Utilisation de `@Input` et `@Output` selon le cours.
- [ ] Directives `@if` / `@for` ou équivalent accepté.
- [ ] Pipe personnalisée utilisée dans une vraie vue.
- [ ] Services Angular et injection de dépendances.
- [ ] Routing avec au moins un paramètre de route.
- [ ] Reactive Forms.
- [ ] Au moins un validateur personnalisé.
- [ ] `HttpClient` connecté au backend.
- [ ] CRUD complet depuis l'interface pour les entités choisies.
- [ ] État partagé avec services et Signals.
- [ ] Test unitaire d'au moins un service.
- [ ] Test unitaire d'au moins un composant.

## Backend / API
- [ ] Au moins deux entités avec CRUD complet.
- [ ] Endpoints REST documentés.
- [ ] Swagger UI accessible.
- [ ] Validation côté serveur.
- [ ] Gestion cohérente des erreurs HTTP.
- [ ] Autorisation par rôle et propriété des ressources.
- [ ] Tests backend pertinents.

## Docker
- [ ] Dockerfile frontend multi-stage : Node puis Nginx.
- [ ] Dockerfile backend.
- [ ] `docker-compose.yml` : frontend, backend, PostgreSQL.
- [ ] `.dockerignore`.
- [ ] `.env.example`.
- [ ] Variables d'environnement réellement utilisées.
- [ ] Volumes PostgreSQL si nécessaire.
- [ ] `docker compose up --build` fonctionne sur une machine propre.

## GitHub / organisation
- [ ] Dépôt nommé selon la convention demandée : `nom-prenom-projet-angular`.
- [ ] Branches séparées par fonctionnalité.
- [ ] Commits réguliers et descriptifs.
- [ ] Pull requests utilisées si demandé.
- [ ] GitHub Projects avec colonnes Backlog / À faire / En cours / En revue / Terminé.
- [ ] README clair avec prérequis et commandes.
- [ ] Capture d'écran de Swagger UI dans le README.

## Livrables de soutenance
- [ ] Dépôt GitHub.
- [ ] Application démarrant via Docker Compose.
- [ ] Rapport PDF : architecture, conception, choix techniques et réalisation.
- [ ] Présentation.
- [ ] Scénario de démonstration testé.
- [ ] L'étudiante sait expliquer le code et les notions imposées.

## Journal de validation
| Date | Fonctionnalité | Vérification effectuée | Résultat | Commit / PR |
|---|---|---|---|---|
| | | | | |
