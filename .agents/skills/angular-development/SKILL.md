---
name: angular-development
description: Développement frontend Angular 18+ de VisionCare - architecture standalone/signals, routes lazy et guards de rôle, intercepteurs JWT, stores, formulaires, filtres liés à l'URL, chat en streaming, design system (beige, ivoire, bleu nuit et doré), accueil "mise au point" avec tableau d'optotypes flou, vue éclatée des couches de l'œil (cornée, iris, pupille, cristallin, corps ciliaire, humeur vitrée, rétine, choroïde, sclère, nerf optique), animations, accessibilité et performance. À utiliser pour toute page, composant, style ou interaction VisionCare, y compris "améliore le frontend", "rends-le dynamique" ou "ajoute une animation".
---

# VisionCare — Angular & interface

## Principes
1. Standalone + signals ; `@if/@for` ; `OnPush` partout ; `strict: true`, pas de `any`.
2. Page (smart) lit un store ; composants de présentation reçoivent `input()` et émettent `output()`.
3. Toute requête a 3 états `loading | error | data` (composant `<vc-async-view>`).
4. L'URL porte l'état partageable (filtres, tri, onglet admin).
5. Un seul moment mémorable par écran ; le reste est sobre.

## Arborescence
```
src/app/ core/ (auth, http, layout)  shared/ui/  features/{home,dashboard,eye,tests,catalog,reco,assistant,admin}/{data-access,ui,pages}
```
`features/*` n'importe jamais un autre feature.

## Écrans signature (implémentés dans `prototype/`)
- **Accueil — la mise au point** : tableau d'optotypes flou + lunettes qui suivent le pointeur ; la zone vue à travers les verres est nette. → `references/hero-focus.md`
- **Œil — vue éclatée** : 9 couches en SVG, curseur d'éclatement, clic/clavier pour sélectionner, curseur « Lumière » (pupille), parcours de la lumière, inclinaison au glisser. → `references/eye-exploded.md`
- **Catalogue** : facettes avec compteurs en direct, pastilles de couleur qui recolorent la monture, comparateur de 3 modèles.
- **Pour vous** : budget + préférences, classement recalculé en direct avec raisons.
- **Assistant** : bulle flottante, streaming, cartes produits.

## Rendre l'interface dynamique
Signals + `computed` pour les filtres · `debounceTime(200)` + `switchMap` pour la recherche · `withViewTransitions()` entre pages · mises à jour optimistes (favoris, comparateur) avec rollback · skeletons · `@defer (on viewport)` pour les blocs lourds · toasts nommés comme l'action, avec « Annuler » sur les suppressions.

## Design system
Tokens dans `assets/tokens.css` (importer en premier). Détails typographie, composants, motion, a11y : `references/design-system.md`. Interdits : couleur en dur, bouton sur deux lignes, décor qui chevauche le texte, animation sans `prefers-reduced-motion`.

## Données
`assets/eye-parts.json` : source unique des fiches (UI, bulles d'info, assistant IA).

## Qualité
Responsive 360 → 1440 · clavier complet · `aria-live="polite"` pour résultats et chat · alternative textuelle aux visuels (liste des structures) · budgets de bundle dans `angular.json` · tests : voir skill `testing`.

## Références
`patterns.md` (intercepteurs, guards, store + URL, SSE, formulaires) · `design-system.md` · `hero-focus.md` · `eye-exploded.md`
