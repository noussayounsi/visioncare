# Cahier des charges — VisionCare

## 1. Objectif général
Concevoir une application web responsive qui aide les utilisateurs à découvrir l'anatomie de l'œil,
à effectuer des activités de sensibilisation au confort visuel et à trouver des lunettes adaptées à
leurs préférences et à leur budget.

## 2. Utilisateurs et rôles
- **Visiteur** : découvre la présentation et le catalogue public, selon les règles d'accès définies.
- **Utilisateur (USER)** : gère son profil, ses préférences, ses tests, ses recommandations et ses
  conversations avec l'assistant.
- **Administrateur (ADMIN)** : gère les marques et les produits du catalogue et consulte les statistiques.
- **Fournisseur IA externe** : système tiers appelé uniquement par le backend.

## 3. Exigences fonctionnelles

### F01 — Authentification
Inscription, connexion, déconnexion, profil et contrôle d'accès par rôle. Les mots de passe sont
hachés côté serveur. Les routes et API privées sont protégées.

### F02 — Tableau de bord
Présenter les raccourcis vers les fonctionnalités, les derniers résultats indicatifs et les
recommandations récentes.

### F03 — Anatomie 3D
Afficher un modèle 3D interactif de l'œil avec rotation et zoom. La sélection d'une structure affiche
son nom et une explication pédagogique. Les structures ciblées sont : cornée, iris, pupille,
cristallin, rétine, corps vitré et nerf optique.

### F04 — Tests visuels indicatifs
Proposer :
- un exercice de lecture de lettres ;
- un questionnaire de confort visuel.

Enregistrer le type, la date et le résultat indicatif. Expliquer que l'environnement et la calibration
influencent les résultats. Ne jamais produire de diagnostic ni de prescription.

### F05 — Catalogue
Gérer deux types de produits : `PRESCRIPTION` (lunettes de vue) et `SUNGLASSES` (lunettes de soleil).
Permettre recherche, filtres, consultation du détail et comparaison. Les prix sont exprimés en TND.

### F06 — Préférences et recommandations
Enregistrer les préférences de l'utilisateur. Filtrer les produits par budget maximal puis calculer
un score de compatibilité explicable. Le score n'est pas une recommandation médicale.

### F07 — Assistant IA intégré
Permettre une conversation en français. L'assistant peut expliquer les contenus de l'application,
aider à comprendre les limites des tests, recueillir les préférences et guider vers des produits.
Le backend gère le contexte, les autorisations et l'appel au fournisseur IA. L'assistant ne diagnostique
pas et ne prescrit pas.

### F08 — Administration
CRUD complet des marques et des lunettes. Réserver les opérations de gestion aux administrateurs.

## 4. Exigences non fonctionnelles
- Interface responsive, accessible et cohérente.
- Architecture séparant frontend, backend et base de données.
- Validation des données côté client et côté serveur.
- Gestion des erreurs et messages compréhensibles.
- Protection des données personnelles et des secrets.
- Documentation OpenAPI/Swagger.
- Tests unitaires et vérification des parcours principaux.
- Démarrage reproductible par Docker Compose.

## 5. Identité visuelle
Direction souhaitée : premium, élégante et sobre.
Palette indicative : beige et blanc cassé avec bleu marine comme couleur principale et accents discrets.
L'interface et les libellés sont en français. Les prix sont affichés en TND.

## 6. Hors périmètre
- Diagnostic ophtalmologique.
- Prescription de verres ou calcul de dioptries.
- Remplacement d'une consultation chez un professionnel de santé.
- Paiement en ligne, sauf demande explicite ultérieure de l'enseignant.
