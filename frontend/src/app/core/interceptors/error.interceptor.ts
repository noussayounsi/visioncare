import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/**
 * Central HTTP handling:
 * - sends the session cookie (auth is a server session, so there is no token to add);
 * - 401 on a protected call: the session expired, so clear the user and go to the login page;
 * - status 0: the server cannot be reached.
 * Other errors go back to the caller, which shows a message for its own context.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  // AuthService is read lazily: its constructor calls /api/auth/me through this interceptor, so injecting it here would be circular.
  const injector = inject(Injector), router = inject(Router), toast = inject(ToastService);
  return next(req.clone({ withCredentials: true })).pipe(catchError((err: HttpErrorResponse) => {
    if (err.status === 0) toast.show('Serveur injoignable. Vérifiez votre connexion.');
    else if (err.status === 401 && !req.url.startsWith('/api/auth/') && injector.get(AuthService).user()) {
      injector.get(AuthService).user.set(null);
      toast.show('Votre session a expiré. Reconnectez-vous.');
      router.navigateByUrl('/connexion');
    }
    return throwError(() => err);
  }));
};
