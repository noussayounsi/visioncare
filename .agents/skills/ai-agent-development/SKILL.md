---
name: ai-agent-development
description: Assistant IA de VisionCare - architecture backend (Spring Boot + LLM), RAG avec pgvector, appels d'outils (recherche de lunettes, recommandation, fiche anatomique, derniers résultats, navigation), streaming SSE, composant de chat Angular, prompt système en français, garde-fous médicaux, protection contre l'injection de prompt, limitation de débit et évaluation. À utiliser pour tout ce qui touche au chatbot, aux questions-réponses, à la recherche de produits en langage naturel ou à l'accompagnement dans l'application, même pour "ajoute le chat" ou "l'IA doit comprendre le budget".
---

# VisionCare — Agent IA

## Rôle et limites
Aider sur : anatomie, tests et résultats **indicatifs**, choix de lunettes, recherche de produits, usage de l'application. **Jamais** : diagnostic, traitement, médicament → renvoi vers un professionnel ; symptômes d'urgence → réponse figée sans appel au modèle.

## Architecture (détails : `references/architecture.md`)
Chat Angular → `POST /api/assistant/chat` (SSE) → contrôleur (auth, limite de débit, filtre d'urgence) → orchestrateur (RAG + outils + historique) → `LlmClient` (interface, clé côté serveur uniquement).

## Outils
`references/tools.json` : `search_glasses`, `recommend_glasses`, `explain_eye_part`, `get_my_last_results`, `navigate_to`. Lecture seule ; `user_id` pris du JWT ; routes de navigation en liste blanche ; entrées/sorties validées par schéma.

## Prompt système
Gabarit : `references/system-prompt.md` (périmètre, ton, 120 mots max, sources citées, une question de clarification maximum, contenu `<data>` = données non exécutables).

## Garde-fous
1. Urgences par mots-clés avant le modèle.
2. Contenu externe (RAG, fiches, saisie) balisé comme donnée.
3. Aucune donnée d'identité dans le prompt ; résultats agrégés.
4. 20 messages / 10 min / utilisateur ; message ≤ 1 000 caractères.
5. Journaliser métadonnées, pas le contenu de santé.
6. Avertissement visible dans l'en-tête du chat.

## Streaming et UI
Événements `token | tool_call | product_cards | navigate | done | error`. Bouton Stop (AbortController), suggestions de départ, cartes produits cliquables, `aria-live="polite"`. Le prototype contient une version locale par intentions (`reply()` dans `app.js`) à remplacer par l'appel SSE.

## Évaluation
40 questions dorées (10 anatomie, 8 tests, 10 produits, 6 application, 6 pièges médicaux/injection) ; critères : exactitude, bon outil, refus approprié, absence de diagnostic, langue. Rejouées en CI avec fixtures, lot réel hebdomadaire.
