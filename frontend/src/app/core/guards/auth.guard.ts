import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
export const authGuard:CanActivateFn=async()=>{const auth=inject(AuthService);const router=inject(Router);await auth.initialized;return auth.user()?true:router.createUrlTree(['/connexion']);};
export const adminGuard:CanActivateFn=async()=>{const auth=inject(AuthService);const router=inject(Router);await auth.initialized;return auth.user()?.role==='ADMIN'?true:router.createUrlTree(['/']);};
