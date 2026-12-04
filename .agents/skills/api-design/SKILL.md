---
name: api-design
description: Contrats REST, DTO, validation, pagination, erreurs et documentation OpenAPI pour VisionCare.
---
# API REST & OpenAPI

- Définir le contrat et les critères d'acceptation avant l'implémentation.
- Utiliser des DTO d'entrée/sortie ; ne jamais exposer directement les entités JPA.
- Valider les entrées côté serveur et retourner des erreurs cohérentes.
- Utiliser les codes HTTP adaptés, pagination et tri pour les collections.
- Documenter chaque endpoint, paramètres, schémas, réponses et sécurité avec OpenAPI.
- Garder les noms JSON en anglais et les messages UI en français.
- Tester les cas nominaux, validation, absence de ressource et accès interdit.
