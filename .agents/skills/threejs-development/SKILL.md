---
name: threejs-development
description: Conception et intégration de la visualisation 3D interactive de l'œil dans VisionCare avec Three.js.
---
# Three.js — Œil interactif

- Utiliser Three.js dans un composant Angular dédié, avec cycle de vie Angular correctement géré.
- Séparer scène, caméra, renderer, contrôles, géométrie et données descriptives.
- Prévoir rotation, zoom, sélection des structures et panneau d'information accessible.
- Libérer renderer, géométries, matériaux, textures et écouteurs dans `ngOnDestroy`.
- Prévoir une alternative textuelle et une navigation clavier ; ne pas dépendre uniquement de la couleur.
- Optimiser le nombre de polygones et gérer le redimensionnement.
- Ne pas présenter le modèle comme une imagerie médicale.
