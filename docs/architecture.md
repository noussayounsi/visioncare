# Architecture technique — VisionCare

## 1. Architecture logique

```text
Navigateur
   |
   v
Frontend Angular
   |  HTTP/JSON
   v
Backend Spring Boot (API REST)
   |             |----------------> Fournisseur IA externe
   |             |                  (clé secrète côté serveur)
   v
PostgreSQL

Three.js est utilisé dans Angular pour le rendu 3D de l'œil.
Docker Compose orchestre frontend, backend et PostgreSQL.
```

## 2. Responsabilités

### Angular
- composants de présentation réutilisables ;
- routing et navigation ;
- formulaires réactifs et validations UX ;
- services HTTP injectables ;
- état partagé via services et Signals ;
- rendu 3D via Three.js ;
- aucune clé IA ou identifiant de base de données.

### Spring Boot
- API REST et logique métier ;
- authentification et autorisation ;
- validation serveur ;
- accès aux données via repositories ;
- moteur de recommandation explicable ;
- gestion des conversations et intégration du fournisseur IA ;
- documentation Swagger/OpenAPI.

### PostgreSQL
Stockage relationnel des utilisateurs, préférences, marques, lunettes, tests, tentatives,
recommandations et conversations.

## 3. Découpage backend indicatif
```text
backend/
└── src/main/java/.../visioncare/
    ├── config/
    ├── security/
    ├── controller/
    ├── dto/
    ├── entity/
    ├── enums/
    ├── repository/
    ├── service/
    └── exception/
```

## 4. Découpage frontend indicatif
```text
frontend/src/app/
├── core/          # services singleton, guards, interceptors
├── shared/        # composants et pipes réutilisables
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── eye-anatomy/
│   ├── visual-tests/
│   ├── catalogue/
│   ├── recommendations/
│   ├── assistant/
│   └── admin/
└── app.routes.ts
```

La structure exacte doit être adaptée à la version Angular choisie et au style de composants
(standalone ou modules) exigé par le cours.

## 5. Contrats API initiaux
Exemples à affiner pendant l'implémentation :
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users/me`
- `GET|POST /api/brands`
- `GET|PUT|DELETE /api/brands/{id}`
- `GET|POST /api/glasses`
- `GET|PUT|DELETE /api/glasses/{id}`
- `GET|POST /api/test-attempts`
- `GET /api/users/me/test-attempts`
- `GET|POST /api/recommendations`
- `POST /api/assistant/conversations`
- `GET /api/assistant/conversations/{id}/messages`
- `POST /api/assistant/conversations/{id}/messages`

Les endpoints d'administration doivent être protégés par le rôle ADMIN. Les ressources utilisateur
doivent vérifier la propriété côté serveur.

## 6. Déploiement Docker
- frontend : build Angular dans une image Node, puis servir les fichiers compilés avec Nginx ;
- backend : image Java contenant l'application Spring Boot ;
- database : image PostgreSQL avec volume persistant ;
- variables d'environnement pour les paramètres et secrets ;
- healthcheck PostgreSQL et dépendance backend adaptée à la disponibilité de la base.

Ne jamais committer un `.env` réel.
