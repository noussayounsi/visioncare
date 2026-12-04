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
- Modèle pédagogique interactif de l'œil, sélection des structures, éclatement, rotation et réglage de la lumière.
- Assistant VisionCare côté backend : réponses pédagogiques locales, recherche simple dans le catalogue, garde-fous sur les demandes médicales, limite de débit et intégration LLM OpenAI facultative avec clé uniquement côté serveur.
- Administration CRUD des lunettes et des marques et indicateurs agrégés.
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
- Vérification de l'intégrité : les 55 fichiers des Skills présents dans l'archive initiale sont identiques octet par octet ; aucun Skill n'a été modifié.
- Compilation Angular AOT (`ngc -p tsconfig.app.json`) : réussie après correction des chemins d'import et du template de recommandation.
- Compilation complète Angular (`ng build`) : non validée ici, car les `node_modules` de l'archive proviennent d'un environnement Windows et le runtime disponible ici est Node 22.16.0, inférieur au minimum demandé par Angular CLI 22 (22.22.3 ou 24.15.0). Une installation propre est nécessaire dans Docker ou avec Node 24.15+.
- Compilation/tests Maven : non exécutés, car le wrapper Maven n'a pas pu télécharger Maven depuis Maven Central dans cet environnement.
- Docker Compose : non exécuté, Docker n'est pas installé dans l'environnement de vérification.

## À savoir
- Sans `VISIONCARE_AI_API_KEY`, l'assistant fonctionne avec une base de connaissances locale ; avec une clé valide, le backend tente l'appel au modèle configuré. Aucune clé n'est embarquée dans Angular.
- Le modèle de l'œil reprend le comportement interactif vectoriel éclaté du HTML de référence (SVG avec rotation, sélection et contrôle de lumière) ; ce n'est pas un rendu WebGL/Three.js.
- L'assistant n'intègre pas encore le RAG pgvector, les appels d'outils structurés ni le streaming SSE décrits dans les Skills ; l'appel LLM est une intégration simple non-streamée.
- Les tests visuels restent des exercices pédagogiques et non des mesures cliniques.
