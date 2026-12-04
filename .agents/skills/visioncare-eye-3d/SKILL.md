---
name: visioncare-eye-3d
description: Visualisation 3D interactive de l'anatomie de l'œil dans VisionCare avec Three.js - modèle procédural ou glTF, rotation, zoom, survol/sélection (cornée, iris, pupille, cristallin, rétine, nerf optique), vue en coupe, dilatation de la pupille, textes pédagogiques, accessibilité et performance. À utiliser dès qu'il est question de l'œil en 3D, de Three.js, d'anatomie, de modèle glTF, de raycasting ou de contenu pédagogique sur la vision, même si la demande est formulée simplement comme "montre-moi l'œil" ou "ajoute un zoom".
---

# VisionCare — Œil 3D

## Objectifs UX
1. Comprendre en < 1 min où se trouve chaque structure et son rôle.
2. Manipuler sans effort : glisser = tourner, molette/pincement = zoomer, clic = sélectionner.
3. Offrir une **vue en coupe** pour voir l'intérieur (cristallin, rétine, nerf optique).
4. Alternative **sans WebGL** : liste textuelle navigable au clavier (obligatoire).

## Structures et données
Source unique : `references/eye-parts.json` (id, nom FR, couleur, rôle, fait marquant, question pour s'auto-tester). L'UI latérale, les infobulles 3D et l'assistant IA lisent la même source.

## Construction procédurale (sans asset externe)
Axe de regard = +Z. Rayon de la sclère = 1.
| Structure | Géométrie Three.js | Détail |
|---|---|---|
| Sclère | `SphereGeometry(1,48,48)` | blanc cassé, `DoubleSide` (coupe) |
| Cornée | calotte `SphereGeometry(.62, 48, 32, 0, 2π, 0, 1.0)` | pivotée `rotation.x = +π/2`, centre z=.518, transparente (`opacity .25`) |
| Iris | `RingGeometry(.1, .5, 64)` | z=.72, couleur paramétrable |
| Pupille | `CircleGeometry(.3, 48)` | z=.725, `scale` ∈ [.45, 1] = dilatation |
| Cristallin | `SphereGeometry(.3)` | `scale.z = .55`, z=.5, jaune translucide |
| Rétine | calotte `SphereGeometry(.93, 48, 32, 0, 2π, 0, 2.2)` | `rotation.x = -π/2` (ouvre vers l'arrière) |
| Nerf optique | `CylinderGeometry(.12,.12,.8)` | tourné `x=π/2`, position (.28, 0, -1.3) |

Vue en coupe : `renderer.localClippingEnabled = true` ; plan `Plane(new Vector3(-1,0,0), c)` avec `c=0` (coupe) ou `c=10` (aucune coupe) appliqué à **tous** les matériaux.

## Interactions
- Rotation : `pointerdown/move/up` sur le canvas avec inertie (`vel *= .92`), limite verticale ±70°, `touch-action: none`.
- Zoom : molette + pincement, caméra z ∈ [2.2, 6], interpolation (`lerp .12`).
- Sélection : `Raycaster` ; distinguer clic de glisser (déplacement < 4 px). Survol : `emissive` léger.
- Sélectionner rétine/cristallin/nerf **active la coupe** automatiquement et recentre la caméra.
- Curseur « Lumière » : pupille se contracte/dilate (`scale = lerp(1, .45, light)`) — moment pédagogique fort.
- Rotation automatique lente au repos, **désactivée** si `prefers-reduced-motion`.

## Accessibilité & robustesse
- `<canvas role="img" aria-label="Modèle 3D interactif de l'œil">` + liste de boutons équivalente (`aria-pressed`).
- Détecter WebGL ; sinon afficher uniquement la liste + schéma SVG.
- `ResizeObserver` pour le canvas ; `devicePixelRatio` plafonné à 2.
- **Libérer** à la destruction : `geometry.dispose()`, `material.dispose()`, `renderer.dispose()`, retirer les écouteurs, stopper `requestAnimationFrame`.

## Passer à un modèle glTF
Quand un modèle réaliste est disponible : `GLTFLoader` + `DRACOLoader`, nommer les maillages exactement comme les `id` de `eye-parts.json` (`cornea`, `iris`, `pupil`, `lens`, `retina`, `optic_nerve`, `sclera`) ; poids cible < 2 Mo ; compresser les textures en KTX2.

## Intégration Angular
Composant `EyeViewerComponent` : création de la scène dans `afterNextRender`, `NgZone.runOutsideAngular` pour la boucle d'animation, `input()` pour `selectedId`, `output()` pour `partSelected`. Charger Three.js via `import('three')` dynamique.

## Contenu pédagogique : règles de rédaction
Phrases courtes, une métaphore par structure (ex. cristallin = « lentille de mise au point »), jamais de diagnostic, renvoyer vers un professionnel pour toute gêne persistante.
