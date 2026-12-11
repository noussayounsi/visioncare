# VisionCare — état de l'implémentation

## Base visuelle
Le modèle HTML fourni est archivé dans `docs/reference/VisionCare-modele-HTML.html`. Le shell Angular, la page d'accueil, les couleurs, les polices, les cartes, les filtres, la comparaison et les pages fonctionnelles reprennent sa direction visuelle. Le fichier HTML autonome n'est pas exécuté dans l'application Angular.

## Fonctionnalités implémentées dans cette version
- Navigation Angular responsive et routes principales.
- Catalogue alimenté par l'API, filtres par type, forme, matière, couleur et prix.
- Détail d'une monture.
- Comparaison de deux à trois montures.
- Recommandations calculées côté backend, budget maximal strict et score normalisé sur les préférences sélectionnées.
- Inscription, connexion et déconnexion par session HTTP, mots de passe BCrypt et rôles USER/ADMIN.
- Garde de routes Angular et autorisations backend pour les écritures du catalogue et les statistiques admin.
- Tableau de bord, profil, tests indicatifs, historique des résultats.
- Modèle pédagogique interactif de l'œil en 3D (Three.js) : rotation, zoom, vue éclatée animée, survol et sélection des structures, réglage de la lumière et trajet du photon. Les noms restent dans la liste latérale, pas sur les couches 3D.
- Assistant VisionCare côté backend : réponses pédagogiques locales, recherche simple dans le catalogue, garde-fous sur les demandes médicales, limite de débit et intégration LLM OpenAI facultative avec clé uniquement côté serveur.
- Administration CRUD des lunettes, des marques et des résultats de tests (troisième entité), avec indicateurs agrégés.
- Migrations Flyway : schéma initial, catalogue de base, catalogue enrichi et fiches anatomiques.
- Docker Compose, proxy Nginx vers l'API, configuration `.env.example`.

## Initialisation des données
Flyway exécute automatiquement les migrations au démarrage du backend :
- `V1__create_initial_schema.sql` : tables principales et tests indicatifs.
- `V2__seed_catalog.sql` : marques et montures initiales.
- `V3__seed_reference_catalog.sql` : modèles du catalogue inspirés du HTML, avec prix en TND.
- `V4__eye_anatomy_content.sql` : fiches pédagogiques de l'œil.

`AdminSeeder` crée un compte ADMIN uniquement s'il n'existe pas. Définir ses identifiants dans `.env` avant le premier lancement.

## Vérifications réellement effectuées dans l'environnement de travail
- Compilation Angular de production (`npm run build`) : réussie (11/12/2026, Angular 22).
- Tests unitaires Angular (`ng test --watch=false`) : 6 fichiers, 18 tests réussis, dont le nouveau `admin-test-attempt.service.spec.ts`.
- Compilation et tests Maven (Java 21, `mvn test`) : 12 tests réussis, 0 échec.
- Docker Compose : les trois services `visioncare-frontend`, `visioncare-backend` et `visioncare-db` démarrent ; `docker compose up --build` est relancé après les modifications.
- Vérification de l'intégrité : les Skills présents dans l'archive initiale n'ont pas été modifiés.

## À savoir
- Sans `VISIONCARE_AI_API_KEY`, l'assistant fonctionne avec une base de connaissances locale ; avec une clé valide, le backend tente l'appel au modèle configuré. Aucune clé n'est embarquée dans Angular.
- Le modèle de l'œil est un vrai rendu WebGL/Three.js : boule 3D découpée, textures procédurales, éclatement animé et sélection au clic ou au clavier. La liste latérale des structures reste l'alternative accessible sans WebGL.
- L'assistant n'intègre pas encore le RAG pgvector, les appels d'outils structurés ni le streaming SSE décrits dans les Skills ; l'appel LLM est une intégration simple non-streamée.
- Les tests visuels restent des exercices pédagogiques et non des mesures cliniques.
