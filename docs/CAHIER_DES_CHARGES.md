# Cahier des charges — VisionCare

## Objectif
Développer une application web responsive qui sensibilise à la santé visuelle, présente l'anatomie de l'œil de manière interactive et aide à choisir des lunettes selon un budget et des préférences.

## Acteurs
- Visiteur : découvre les informations publiques et le catalogue selon les règles d'accès retenues.
- Utilisateur : gère son compte, réalise les tests indicatifs, consulte ses résultats, configure ses préférences, obtient des recommandations et utilise l'assistant IA.
- Administrateur : gère les marques et les produits du catalogue et consulte les statistiques.
- Fournisseur IA externe : service tiers appelé exclusivement par le backend.

## Modules
1. Comptes, authentification et profil.
2. Tableau de bord et historique.
3. Anatomie de l'œil 3D avec rotation, zoom, sélection des structures et fiches explicatives.
4. Tests visuels : lecture de lettres et questionnaire de confort ; résultats informatifs et limites explicites.
5. Catalogue : lunettes de vue et solaires, recherche, filtres, fiches et comparaison.
6. Recommandations : budget maximal comme filtre strict ; score de compatibilité explicable selon préférences renseignées.
7. Assistant IA : explications pédagogiques, aide aux tests, recherche catalogue et explication des recommandations ; aucune capacité de diagnostic.
8. Administration : CRUD marques et lunettes, statistiques.

## Exigences non fonctionnelles
Sécurité des comptes, validation côté serveur, responsive, accessibilité clavier, documentation API, tests, traçabilité Git et démarrage Docker reproductible.
