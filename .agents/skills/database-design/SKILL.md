# Database design skill

- Utiliser PostgreSQL et respecter `docs/modele-relationnel-postgresql.sql` comme proposition initiale.
- Vérifier les types, clés primaires, clés étrangères, contraintes et index.
- Prévoir migrations versionnées (Flyway ou Liquibase) plutôt que modifier manuellement une base partagée.
- Utiliser des montants `NUMERIC`, jamais `FLOAT`, pour les prix.
- Définir clairement les règles de suppression (`CASCADE`, `RESTRICT`) et les justifier.
- Ne jamais supprimer ou réinitialiser les données sans accord explicite.
- Prévoir les contraintes d'unicité et les validations métier côté backend également.
