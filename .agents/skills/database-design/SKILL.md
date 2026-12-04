---
name: database-design
description: Conception de la base PostgreSQL de VisionCare - schéma (utilisateurs, refresh tokens, marques, lunettes, résultats de tests, favoris, audit, messages de l'assistant), migrations Flyway, index (filtres, recherche plein texte française), requêtes de statistiques, jeux de données, RGPD et pgvector pour la recherche sémantique. À utiliser pour ajouter une table ou une colonne, optimiser une requête, écrire une migration, prévoir un index ou calculer un indicateur, même pour "modifie le modèle de données".
---

# VisionCare — Base de données

## Schéma de départ
`assets/V1__init.sql` : `users`, `refresh_tokens`, `brands`, `glasses`, `test_results`, `favorites`, `audit_log`, `assistant_messages`.

## Règles
- **Flyway uniquement** : jamais de `ddl-auto=update`. Une migration = un fichier `V{n}__description.sql`, immuable une fois fusionnée ; corriger par une nouvelle migration.
- UUID (`gen_random_uuid()`), `TIMESTAMPTZ`, montants en **centimes** (`INTEGER CHECK >= 0`), énumérations en `VARCHAR + CHECK` (évolutif) plutôt qu'`ENUM` natif.
- Clés étrangères explicites ; `ON DELETE CASCADE` seulement pour les données personnelles (résultats, favoris, messages).
- `score_json` (JSONB) pour les détails de tests ; colonnes dédiées pour ce qu'on filtre.

## Index
| Besoin | Index |
|---|---|
| Liste filtrée par type et prix | `(type, price_cents)` |
| Marque | `brand_id` |
| Recherche texte | GIN `to_tsvector('french', name \|\| ' ' \|\| description)` |
| Historique d'un utilisateur | `(user_id, created_at DESC)` |
| Conversation | `(conversation_id, id)` |
Vérifier avec `EXPLAIN (ANALYZE, BUFFERS)` avant d'ajouter un index.

## Statistiques (agrégées, anonymes)
```sql
-- tests par semaine et par type
SELECT date_trunc('week', created_at) AS week, type, count(*) FROM test_results GROUP BY 1, 2 ORDER BY 1;
-- acuité par tranche (groupes < 5 à masquer côté service)
SELECT CASE WHEN (score_json->>'acuity')::numeric < .5 THEN '<0.5' WHEN (score_json->>'acuity')::numeric < .8 THEN '0.5-0.7' ELSE '>=0.8' END AS band, count(*)
FROM test_results WHERE type = 'LETTERS' GROUP BY 1;
-- prix médian par type
SELECT type, percentile_cont(.5) WITHIN GROUP (ORDER BY price_cents) FROM glasses GROUP BY type;
```

## RGPD
Suppression de compte = cascade ; export des résultats en CSV ; `audit_log.actor_id` en `SET NULL` ; pas de contenu de santé dans les logs applicatifs ; conservation des messages de l'assistant limitée (purge planifiée 90 jours).

## Recherche sémantique (assistant)
Extension `vector` : table `knowledge_chunks(id, source, title, content, embedding vector(1024))` + index `ivfflat`/`hnsw` ; requête top-4 par distance cosinus. Voir `ai-agent-development`.

## Données de test
`project-analysis/references/glasses.seed.json` (14 montures) → script d'import `INSERT … ON CONFLICT DO NOTHING` en profil `dev` uniquement.
