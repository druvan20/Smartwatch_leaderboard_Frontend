import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { roleGuard } from '../../core/guards/role.guard';

export const CHALLENGES_ROUTES: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./challenge-list/challenge-list.component').then((m) => m.ChallengeListComponent),
  },
  {
    path: 'new',
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' },
    loadComponent: () => import('./challenge-form/challenge-form.component').then((m) => m.ChallengeFormComponent),
  },
  {
    path: ':id/edit',
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' },
    loadComponent: () => import('./challenge-form/challenge-form.component').then((m) => m.ChallengeFormComponent),
  },
  {
    path: ':id',
    canActivate: [authGuard],
    loadComponent: () => import('./challenge-detail/challenge-detail.component').then((m) => m.ChallengeDetailComponent),
  },
];
