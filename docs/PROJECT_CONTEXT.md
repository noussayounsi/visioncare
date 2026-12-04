# VisionCare — Contexte de projet

VisionCare est une application web de sensibilisation à la santé visuelle et d'aide au choix de lunettes. Elle combine apprentissage interactif, tests visuels indicatifs, catalogue et recommandations.

## Décisions
- Angular standalone + TypeScript strict + Signals.
- Spring Boot / Java 21, REST API, Swagger/OpenAPI.
- PostgreSQL + Flyway.
- Docker Compose.
- UI française, devise TND.
- Palette beige/ivoire/bleu nuit/doré ; Instrument Serif et Instrument Sans.
- Catalogue mixte : lunettes de vue et lunettes de soleil.
- Tests : lecture de lettres et questionnaire de confort.
- Assistant IA intégré via le backend.
- Three.js pour l'œil 3D.
- Authentification par comptes ; rôles USER et ADMIN.

## Limites fonctionnelles
Les tests ne sont pas médicaux et ne produisent aucune ordonnance. Les recommandations portent sur le style, les préférences et le budget, pas sur la correction visuelle.
