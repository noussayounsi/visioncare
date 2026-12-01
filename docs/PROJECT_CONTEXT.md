# VisionCare — Contexte central du projet

## 1. Présentation
VisionCare est une application web de sensibilisation au confort visuel et de découverte de lunettes.
Elle combine un espace utilisateur, des tests visuels indicatifs, une visualisation 3D de l'œil,
un catalogue de lunettes, un moteur de recommandation explicable et un assistant IA intégré.

## 2. Décisions validées
| Sujet | Décision |
|---|---|
| Nom | VisionCare |
| Frontend | Angular |
| Backend | Spring Boot |
| SGBD | PostgreSQL |
| API | REST + Swagger/OpenAPI |
| Déploiement | Docker Compose |
| Anatomie 3D | Three.js |
| Langue UI | Français |
| Devise | TND |
| Catalogue | Lunettes de vue et lunettes de soleil |
| Type d'agent IA | Integrated (intégré à l'application) |
| Public | Particuliers et magasins d'optique |
| Authentification | Inscription, connexion, déconnexion, profil et rôles |
| Tests visuels | Lecture de lettres et questionnaire de confort |

## 3. Modules fonctionnels
1. **Authentification et profil** : création de compte, connexion, déconnexion, profil et rôles USER/ADMIN.
2. **Tableau de bord** : aperçu, derniers résultats indicatifs, recommandations et accès aux modules.
3. **Anatomie 3D** : rotation, zoom, sélection des structures (cornée, iris, pupille, cristallin,
   rétine, corps vitré, nerf optique) et panneau explicatif.
4. **Tests visuels** : test de lecture de lettres et questionnaire de confort. Afficher les limites
   et les facteurs pouvant influencer le résultat (distance, taille d'écran, luminosité, calibration).
5. **Catalogue** : recherche, filtres, détail et comparaison des lunettes de vue et de soleil.
6. **Préférences et recommandations** : budget maximal, style, forme, matière, couleur et marque ;
   filtrage par budget puis classement explicable.
7. **Assistant IA intégré** : conversation en français, explications anatomiques, aide à l'utilisation,
   explication des limites des tests, compréhension des préférences et recherche dans le catalogue.
8. **Administration** : CRUD des marques et lunettes, statistiques de catalogue, accès ADMIN.

## 4. Assistant IA : distinction essentielle
Le **Codex** est l'agent de développement utilisé par l'étudiante pour construire le projet.
Le **VisionCare AI Assistant** est une fonctionnalité de l'application finale destinée aux utilisateurs.
Ce sont deux outils différents.

L'assistant intégré appelle le backend Spring Boot. Le backend contrôle les données et appelle le
fournisseur IA externe. Aucune clé API ne doit être exposée dans Angular.

## 5. Recommandation de lunettes
Approche initiale proposée :
- budget maximal : filtre obligatoire (les articles au-dessus du budget sont exclus) ;
- style : 30 % ;
- forme : 25 % ;
- matière : 15 % ;
- couleur : 10 % ;
- marque : 20 %.

Les poids sont une proposition de départ à valider. Si un critère n'est pas renseigné, il ne doit pas
être compté comme une incompatibilité : recalculer le score sur les seuls critères renseignés.
Le backend doit retourner le score et une explication compréhensible.

## 6. Contraintes médicales et confidentialité
VisionCare n'est pas un dispositif médical. Les résultats des tests sont indicatifs, non diagnostiques,
et ne permettent pas de fournir une prescription. L'application doit recommander de consulter un
professionnel en cas de gêne persistante ou de doute.
Les conversations IA, préférences et résultats sont privés. Le backend vérifie l'identité et les droits
sur chaque ressource.

## 7. Exigences académiques
Voir `checklist-professeur.md`. La priorité est de démontrer les notions Angular explicitement demandées,
et non seulement de produire une interface visuellement aboutie.

## 8. Périmètre de réalisation conseillé
Construire dans cet ordre :
1. cadrage, dépôt Git et architecture ;
2. base PostgreSQL et backend Spring Boot avec deux CRUD ;
3. Swagger et tests backend ;
4. frontend Angular, routing, composants, services et HttpClient ;
5. formulaires réactifs, validateur personnalisé, Signals et pipe ;
6. catalogue et recommandations ;
7. tests visuels et anatomie 3D ;
8. assistant IA intégré ;
9. administration ;
10. Docker Compose, README, rapport et préparation de la démonstration.

Cet ordre peut être ajusté selon les échéances et les consignes exactes de l'enseignant.
