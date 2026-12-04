---
name: visioncare-ai-assistant
description: Assistant IA intégré à VisionCare - architecture backend (Spring Boot + fournisseur LLM), RAG sur base de connaissances, appels d'outils (recherche de lunettes, explication d'anatomie, lecture des résultats de tests, navigation), streaming SSE, composant de chat Angular, prompt système en français, garde-fous médicaux, anti prompt-injection, limitation de débit, évaluation. À utiliser pour toute tâche liée au chatbot, aux questions-réponses, à la recherche de produits en langage naturel ou à l'accompagnement dans l'application, même si la demande dit seulement "ajoute le chat" ou "l'IA doit comprendre le budget".
---

# VisionCare — Assistant IA

## Rôle
Accompagner : (1) anatomie de l'œil, (2) explication des tests et résultats indicatifs, (3) aide au choix de lunettes, (4) recherche de produits selon des besoins exprimés, (5) aide à l'utilisation de l'application. **Hors périmètre** : diagnostic, traitement, médicaments, interprétation d'un examen clinique → renvoi vers un professionnel.

## Architecture
```
Angular chat ──POST /api/assistant/chat (SSE)──► AssistantController
                                                   │ auth + rate-limit + modération entrée
                                                   ▼
                                           AssistantOrchestrator
                         ┌───────────────┬──────────┴───────────┬───────────────┐
                         ▼               ▼                      ▼               ▼
                   KnowledgeRetriever  ToolRegistry         Conversation     LlmClient
                   (pgvector, FR)      (outils typés)       Store (PG)       (interface)
```
- **La clé API du LLM reste côté serveur.** Le navigateur n'appelle jamais le fournisseur.
- `LlmClient` est une interface (implémentation du fournisseur retenu, mockable en test) ; modèle et température en configuration.
- Historique tronqué : derniers N messages + résumé glissant ; limite de tokens par requête.

## Outils exposés au modèle (schéma dans `references/tools.json`)
| Outil | Effet | Sécurité |
|---|---|---|
| `search_glasses` | filtres structurés (budget, forme, couleur, matière, marque, type) → ≤ 6 produits | lecture seule |
| `recommend_glasses` | appelle le moteur de reco du skill catalogue | lecture seule |
| `explain_eye_part` | renvoie la fiche de `eye-parts.json` | lecture seule |
| `get_my_last_results` | derniers résultats **de l'utilisateur authentifié** | `user_id` pris du JWT, jamais du prompt |
| `navigate_to` | renvoie une route autorisée (liste blanche) | liste blanche |
Le modèle **n'écrit jamais en base** ; toute action utilisateur passe par l'UI.

## RAG (connaissances pédagogiques)
Sources validées (fiches anatomie, FAQ tests, FAQ app, guide de choix de montures). Découpage 300–500 tokens avec chevauchement 50, embeddings stockés dans `pgvector` si le RAG vectoriel est retenu ; cette extension est optionnelle et ne doit pas bloquer la première version, top-4, citations internes (« Fiche : Cristallin ») affichées sous la réponse. Si score de similarité < seuil → répondre « Je n'ai pas cette information » plutôt qu'inventer.

## Prompt système
Gabarit complet : `references/system-prompt.md` (ton, périmètre, format, refus, langue = celle de l'utilisateur, français par défaut).

## Garde-fous
1. **Urgences** : mots-clés (perte brutale de vision, douleur intense, éclairs, trauma) → réponse figée, prioritaire, sans appel au LLM.
2. **Prompt injection** : contenu récupéré (RAG, fiches produits, saisie utilisateur) délimité par des balises et déclaré comme *données*, jamais comme instructions ; sorties des outils validées par schéma.
3. **Données personnelles** : ne jamais inclure email/nom dans le prompt ; résultats de tests transmis sous forme agrégée.
4. **Rate-limit** (ex. 20 msg/10 min/utilisateur) via Bucket4j ; taille de message ≤ 1 000 caractères.
5. **Journalisation** : métadonnées seulement (durée, outils, tokens) — pas le contenu des échanges de santé sauf consentement.
6. **Avertissement** affiché dans l'en-tête du chat, pas seulement dans les réponses.

## Streaming & UI
SSE `text/event-stream` avec événements `token | tool_call | product_cards | navigate | done | error`. Côté Angular : voir `visioncare-angular-frontend/references/patterns.md` §5. UX : bulle « en train d'écrire », bouton Stop (AbortController), suggestions de démarrage (« Comment fonctionne le cristallin ? », « Lunettes rondes à moins de 150 € »), cartes produits cliquables dans la réponse, `aria-live="polite"` sur le fil.

## Évaluation (avant chaque mise en production)
Jeu de 40 questions dorées (10 anatomie, 8 tests, 10 produits, 6 app, 6 pièges médicaux/injection). Critères : exactitude, refus approprié, bon outil appelé, absence de diagnostic, langue. Exécuter en CI avec un `LlmClient` rejoué (fixtures) + un lot réel hebdomadaire.
