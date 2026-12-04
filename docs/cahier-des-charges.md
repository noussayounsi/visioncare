# Cahier des charges — VisionCare

## Objectif
Développer une application web responsive de sensibilisation à la santé visuelle et d'aide au choix
de lunettes, avec visualisation 3D, tests indicatifs, recommandations explicables et assistant IA intégré.

## Acteurs
- Visiteur : consulter les pages publiques et le catalogue public.
- Utilisateur : profil, tests, historique, préférences, recommandations et assistant.
- Administrateur : gestion des marques, lunettes et statistiques.
- Fournisseur IA : service externe appelé uniquement par le backend.

## Fonctionnalités
- Authentification : inscription, connexion, déconnexion, profil et rôles.
- Dashboard : raccourcis, derniers résultats indicatifs et recommandations.
- Œil 3D : rotation, zoom, sélection de la cornée, iris, pupille, cristallin, rétine, corps vitré et nerf optique.
- Tests : lecture de lettres et questionnaire de confort ; affichage et historique des résultats indicatifs.
- Catalogue : lunettes de vue et de soleil, recherche, filtres, fiches détaillées et comparaison.
- Recommandations : budget et préférences, classement avec explications.
- Assistant IA : explications pédagogiques, aide à l'utilisation et recherche de lunettes en langage naturel.
- Administration : CRUD marques et lunettes, statistiques.

## Contraintes
- Interface française, devise TND, palette beige/ivoire/bleu nuit.
- Validation côté client et serveur, gestion d'erreurs, responsive et accessibilité.
- API REST documentée, tests et déploiement Docker Compose.
- Aucun diagnostic ou prescription médicale.
