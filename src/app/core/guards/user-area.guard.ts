import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Blocks admins from normal-user flows (dashboard, My Tasks, activity). */
export const userAreaGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  if (authService.hasRole('ROLE_ADMIN')) {
    return router.createUrlTree(['/admin/dashboard']);
  }

  if (!authService.hasRole('ROLE_USER')) {
    return router.createUrlTree(['/unauthorized']);
  }

  return true;
};
