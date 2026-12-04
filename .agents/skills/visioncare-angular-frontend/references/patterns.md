# Patterns Angular VisionCare

## Sommaire
1. Intercepteurs
2. Guards
3. Store à signals avec filtres dans l'URL
4. Résultat typé pour les requêtes
5. Chat en streaming (fetch + ReadableStream)
6. Formulaires typés
7. Composant de chargement/erreur

## 1. Intercepteurs
```ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthStore).accessToken();
  return next(token && req.url.startsWith('/api') ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
};

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService); const auth = inject(AuthStore);
  return next(req).pipe(catchError((e: HttpErrorResponse) => {
    if (e.status === 401) auth.logout({ redirect: true });
    else if (e.status >= 500) toast.error('Le serveur ne répond pas. Réessayez dans un instant.');
    return throwError(() => e);
  }));
};
```
Stocker le **access token en mémoire** et le refresh token en cookie `HttpOnly; Secure; SameSite=Strict`. Pas de JWT dans `localStorage`.

## 2. Guards
```ts
export const authGuard: CanMatchFn = () => inject(AuthStore).isAuthenticated() || inject(Router).createUrlTree(['/connexion']);
export const roleGuard = (role: 'USER' | 'ADMIN'): CanMatchFn => () => {
  const s = inject(AuthStore); return s.hasRole(role) || inject(Router).createUrlTree(['/']);
};
```
Le guard améliore l'UX ; **la sécurité reste côté Spring**.

## 3. Store à signals + query params
```ts
@Injectable({ providedIn: 'root' })
export class CatalogStore {
  private api = inject(GlassesApi); private route = inject(ActivatedRoute); private router = inject(Router);
  readonly filters = signal<GlassesFilters>({ q: '', type: null, brands: [], shapes: [], colors: [], materials: [], maxPrice: null, sort: 'relevance' });
  readonly page = signal(0);
  readonly compare = signal<string[]>([]);
  readonly state = toSignal(
    toObservable(computed(() => ({ f: this.filters(), p: this.page() }))).pipe(
      debounceTime(200),
      tap(({ f, p }) => this.router.navigate([], { queryParams: toParams(f, p), replaceUrl: true })),
      switchMap(({ f, p }) => this.api.search(f, p).pipe(map(data => ({ status: 'data' as const, data })), startWith({ status: 'loading' as const }), catchError(error => of({ status: 'error' as const, error })))),
    ), { initialValue: { status: 'loading' as const } });
  readonly canCompareMore = computed(() => this.compare().length < 3);
  toggleCompare(id: string) { this.compare.update(c => c.includes(id) ? c.filter(x => x !== id) : this.canCompareMore() ? [...c, id] : c); }
}
```

## 4. Résultat typé
```ts
export type Loadable<T> = { status: 'loading' } | { status: 'error'; error: unknown } | { status: 'data'; data: T };
```
Template :
```html
@switch (store.state().status) {
  @case ('loading') { <vc-skeleton-grid [count]="8" /> }
  @case ('error') { <vc-error-state (retry)="store.reload()" /> }
  @case ('data') { @for (g of store.state().data.items; track g.id) { <vc-glasses-card [glasses]="g" /> } @empty { <vc-empty-state message="Aucune monture ne correspond. Élargissez votre budget ou retirez un filtre." /> } }
}
```

## 5. Chat en streaming
`EventSource` ne gère ni POST ni en-têtes : utiliser `fetch`.
```ts
async *stream(message: string, conversationId: string, signal: AbortSignal) {
  const res = await fetch('/api/assistant/chat', { method: 'POST', signal,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.auth.accessToken()}` },
    body: JSON.stringify({ message, conversationId }) });
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buf = '';
  for (;;) { const { done, value } = await reader.read(); if (done) break;
    buf += value; const parts = buf.split('\n\n'); buf = parts.pop()!;
    for (const p of parts) if (p.startsWith('data: ')) yield JSON.parse(p.slice(6)) as ChatEvent; }
}
```
Événements : `token`, `tool_call`, `product_cards`, `navigate`, `done`, `error`.

## 6. Formulaires typés
`NonNullableFormBuilder`, validateurs synchrones nommés (`budgetRange`, `birthYear`), erreurs affichées **sous le champ** via `aria-describedby`, bouton de soumission désactivé seulement pendant l'envoi.

## 7. Cohérence visuelle
Tout composant d'état passe par `<vc-async-view [state]="…">` qui rend skeleton / erreur / vide / contenu avec les mêmes textes et la même animation.
