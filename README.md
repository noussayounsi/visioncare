# VisionCare — Kit de démarrage Codex

Ce kit prépare Codex à t'accompagner dans le développement du projet universitaire VisionCare.
Il contient le contexte du projet, les exigences du professeur, la conception initiale, le modèle
relationnel PostgreSQL, une checklist de validation et des compétences spécialisées pour Codex.

## Important

- Ce ZIP est un **kit de cadrage et de démarrage**, pas une application complète déjà codée.
- Il ne contient pas encore le frontend Angular, le backend Spring Boot ni une base de données opérationnelle.
- Codex doit d'abord lire `AGENTS.md` et `docs/PROJECT_CONTEXT.md`.
- Le projet doit être développé progressivement et chaque fonctionnalité doit être comprise, testée et validée.
- Vérifie les décisions de conception avec ton professeur si son énoncé impose des choix supplémentaires.

## Utilisation

1. Décompresse le ZIP dans le dossier où tu souhaites créer ton projet.
2. Ouvre le dossier `VisionCare_Codex_Starter` dans VS Code.
3. Ouvre Codex dans VS Code (ou dans ton environnement Codex habituel) et vérifie qu'il travaille bien dans ce dossier.
4. Demande-lui :  
   `Lis AGENTS.md et docs/PROJECT_CONTEXT.md. Résume les exigences du projet et propose un plan de réalisation par petites étapes. Ne génère pas encore le code de l'application.`
5. Après validation du plan, commence par l'initialisation Git et la structure du projet, puis avance fonctionnalité par fonctionnalité.

## Structure

```text
VisionCare_Codex_Starter/
├── AGENTS.md
├── README.md
├── .env.example
├── .gitignore
├── docs/
│   ├── PROJECT_CONTEXT.md
│   ├── cahier-des-charges.md
│   ├── architecture.md
│   ├── diagrammes-uml.md
│   ├── modele-relationnel-postgresql.sql
│   └── checklist-professeur.md
└── .agents/skills/
    ├── project-analysis/SKILL.md
    ├── angular-development/SKILL.md
    ├── spring-boot-development/SKILL.md
    ├── database-design/SKILL.md
    ├── ai-agent-development/SKILL.md
    ├── testing/SKILL.md
    └── docker-deployment/SKILL.md
```

Les fichiers de ce kit sont des bases de travail : Codex doit les respecter et signaler toute incohérence
avant de modifier une décision importante.
