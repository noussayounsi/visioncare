# Integrated AI assistant skill

VisionCare AI Assistant est une fonctionnalité du produit, distincte de Codex.
- Angular appelle uniquement l'API VisionCare.
- Spring Boot construit le contexte, contrôle l'identité et les droits, puis appelle le fournisseur IA.
- La clé API est uniquement côté backend via variable d'environnement.
- Ne transmettre au fournisseur que les données strictement nécessaires.
- Vérifier qu'une conversation appartient à l'utilisateur connecté.
- Expliquer l'anatomie et les fonctionnalités ; aider à naviguer dans le catalogue et les préférences.
- Les résultats des tests sont indicatifs : ne jamais diagnostiquer, prescrire ou calculer des dioptries.
- Prévoir les erreurs fournisseur, limites de débit, délais d'attente et journalisation sans données sensibles.
- Rendre les recommandations traçables et ne pas laisser l'IA inventer les caractéristiques ou prix des produits.
