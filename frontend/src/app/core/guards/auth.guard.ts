import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService), router = inject(Router), toast = inject(ToastService);
  await auth.initialized;
  if (auth.user()) return true;
  toast.show('Connectez-vous pour accéder à cette page.');
  return router.createUrlTree(['/connexion']);
};
export const adminGuard: CanActivateFn = async () => {
  const auth = inject(AuthService), router = inject(Router), toast = inject(ToastService);
  await auth.initialized;
  if (auth.user()?.role === 'ADMIN') return true;
  toast.show('Cette page est réservée aux administrateurs.');
  return router.createUrlTree(['/']);
};
