# Vue éclatée de l'œil — technique et contenu

## Couches (de l'avant vers l'arrière)
cornée · iris (+ pupille) · cristallin · corps ciliaire · humeur vitrée · rétine · choroïde · sclère · nerf optique.
Fiches pédagogiques : `assets/eye-parts.json` (id, nom, rôle, fait marquant, question d'auto-test).

## Rendu (SVG pur, aucune dépendance)
- `viewBox="0 0 1120 450"`, axe de l'œil horizontal, chaque couche = `<g class="layer" data-id tabindex="0" role="button">` dessiné en coordonnées locales autour de (0,0).
- Chaque couche a deux abscisses : **assemblée** (`ax`) et **éclatée** (`ex`). Position = `lerp(ax, ex, t)` avec `t ∈ [0,1]` ; transform `translate(x, cy)`.
- Ordre de dessin : arrière → avant (nerf, sclère, choroïde, rétine, vitré, corps ciliaire, cristallin, iris, cornée).
- Dégradés `linearGradient/radialGradient` dans `<defs>` ; corps ciliaire = ellipse en `stroke-dasharray` pour la texture plissée ; choroïde = tracés fins pour les vaisseaux.
- Étiquettes alternées haut/bas avec traits de rappel ; elles apparaissent quand `t > .45` (sinon elles se chevauchent).

## Interactions
| Action | Effet |
|---|---|
| Curseur « Éclatement » | `t` direct |
| Bouton Éclater/Assembler | animation 1,1 s, easing in-out ; instantanée si `prefers-reduced-motion` |
| Clic / Entrée sur une couche ou son libellé | sélection : les autres couches passent à 28 % d'opacité, la couche choisie reçoit un halo (`filter: drop-shadow`) |
| Curseur « Lumière » | `ry` de la pupille 30 → 75 (dilatation) |
| « Suivre la lumière » | séquence cornée → pupille → cristallin → vitré → rétine → nerf optique, 2,3 s par étape, arrêt manuel |
| Glisser sur l'image | inclinaison `rotateY` ±22° (perspective sur le conteneur) ; double-clic = réinitialiser |
| Liste des structures | alternative clavier/lecteur d'écran, mêmes sélections |

## Pièges
- Distinguer clic et glisser (cumul de déplacement > 5 px → ignorer le clic).
- `min-width: 760px` sur le SVG + `overflow-x: auto` sur le conteneur : les libellés restent lisibles sur mobile.
- Nettoyer à la destruction : `cancelAnimationFrame`, timers du parcours, écouteurs `window`.

## Évolution vers un modèle 3D réel
Remplacer le SVG par Three.js + glTF (maillages nommés comme les `id`), garder la liste, les fiches et le parcours de la lumière inchangés ; charger Three.js uniquement sur cette route (`import('three')`).
