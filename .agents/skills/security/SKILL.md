---
name: security
description: Sécurisation des comptes, API, rôles, secrets, données personnelles et intégration IA dans VisionCare.
---
# Sécurité applicative

- Hacher les mots de passe avec un algorithme adapté (BCrypt/Argon2), jamais en clair.
- Appliquer authentification et autorisation côté backend ; l'interface seule ne protège rien.
- Vérifier la propriété des données personnelles à chaque lecture/modification.
- Protéger les endpoints admin par rôle.
- Garder les clés IA et secrets dans variables d'environnement côté serveur.
- Ne jamais journaliser mots de passe, tokens, conversations sensibles ou données personnelles inutiles.
- Valider et limiter taille/type des entrées ; gérer CORS et erreurs sans fuite d'informations.
- Prévoir suppression/export des données utilisateur selon le périmètre RGPD retenu.
