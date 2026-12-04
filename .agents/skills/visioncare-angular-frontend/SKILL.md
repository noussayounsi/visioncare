---
name: visioncare-angular-frontend
description: Architecture et bonnes pratiques Angular 18+ pour VisionCare - composants standalone, signals, routes lazy, guards de rôle, intercepteurs JWT, stores, formulaires typés, filtres synchronisés avec l'URL, états chargement/erreur, performance et accessibilité. À utiliser pour écrire ou refactorer du code frontend VisionCare (pages, services, état, formulaires, routing, appels API, SSE du chat), pour rendre le frontend "dynamique", ou pour structurer le projet Angular, même si l'utilisateur dit seulement "ajoute une page" ou "branche l'API".
---

# VisionCare — Frontend Angular

## Principes
1. **Standalone + signals** : composants standalone, `signal/computed/effect`, `@if/@for` (control flow natif).
2. **Exigence du cours** : démontrer explicitement au moins un composant réutilisable avec les décorateurs `@Input()` et `@Output()`. Les fonctions `input()` / `output()` peuvent être utilisées ailleurs, mais ne remplacent pas cette démonstration exigée.
3. **Smart/dumb** : une page (smart) lit un *store* ; les composants de présentation reçoivent des `input()` et émettent des `output()`.
4. **Pas de `any`**, `strict: true`, modèles TS alignés sur les DTO OpenAPI.
5. **Chaque requête a 3 états** : `loading | error | data` — jamais d'écran blanc.
6. **L'URL est l'état partagé** : filtres du catalogue, tri, onglet admin → query params.
7. `ChangeDetectionStrategy.OnPush` partout.

## Arborescence
```
src/app/
  core/        auth/, http/ (interceptors), config/, layout/
  shared/      ui/ (button, chip, modal, toast, skeleton), pipes/, directives/
  features/
    home/  dashboard/  eye3d/  tests/  catalog/  recommendation/  assistant/  admin/
      data-access/ (api + store)   ui/ (composants purs)   pages/ (routables)
  styles/      tokens.css, base.css
```
Règle d'import : `features/*` peut importer `shared` et `core`, jamais un autre `feature` directement.

## Squelette de configuration
```ts
// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding(), withViewTransitions(), withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    provideAnimationsAsync(),
  ],
};
```
```ts
// app.routes.ts — lazy + rôle vérifié
export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/pages/home.page').then(m => m.HomePage), title: 'Accueil · VisionCare' },
  { path: 'tableau-de-bord', canMatch: [authGuard], loadComponent: () => import('./features/dashboard/pages/dashboard.page') },
  { path: 'oeil-3d', loadComponent: () => import('./features/eye3d/pages/eye.page') },
  { path: 'tests', canMatch: [authGuard], loadChildren: () => import('./features/tests/tests.routes') },
  { path: 'catalogue', loadChildren: () => import('./features/catalog/catalog.routes') },
  { path: 'recommandation', canMatch: [authGuard], loadComponent: () => import('./features/recommendation/pages/reco.page') },
  { path: 'admin', canMatch: [roleGuard('ADMIN')], loadChildren: () => import('./features/admin/admin.routes') },
  { path: '**', loadComponent: () => import('./shared/ui/not-found.page') },
];
```
Pour le détail (intercepteurs, guards, stores, SSE, formulaires) → `references/patterns.md`.

## Rendre l'interface « dynamique » (checklist)
- Filtres : mise à jour **instantanée** (signals + `computed`) avec compteurs de facettes live.
- Recherche : `debounceTime(200)` + annulation (`switchMap`) côté API.
- Listes : pagination serveur ou *infinite scroll* (`IntersectionObserver`), skeletons pendant le chargement.
- Mises à jour optimistes (favoris, comparateur) avec rollback sur erreur.
- Transitions de vue (`withViewTransitions`) entre catalogue → fiche.
- Données cachées 60 s (`shareReplay` ou store) pour le catalogue ; invalidées après une action admin.
- Feedback : toasts nommés comme l'action (« Enregistré », « Supprimé »).

## Performance
`@defer (on viewport)` pour l'œil 3D et le chat · images `NgOptimizedImage` · bundle budgets dans `angular.json` · Three.js chargé uniquement dans la route `oeil-3d` · `trackBy` via `track item.id`.

## Tests
Vitest/Jest pour stores et pipes · Angular Testing Library pour composants · Playwright pour parcours : inscription → test → catalogue → recommandation.
