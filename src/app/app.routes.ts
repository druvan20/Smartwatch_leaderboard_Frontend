import { Routes } from '@angular/router';
import { HealthCheckComponent } from './features/health/health-check.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { AdminDashboardComponent } from './features/dashboard/admin-dashboard.component';
import { UnauthorizedComponent } from './features/unauthorized/unauthorized.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { userAreaGuard } from './core/guards/user-area.guard';
import { LeaderboardComponent } from './features/leaderboard/leaderboard.component';
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'health' },
  { path: 'health', component: HealthCheckComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'home', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [userAreaGuard],
  },
  {
    path: 'admin/dashboard',
    component: AdminDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' },
  },
  {
    path: 'tasks',
    canActivate: [userAreaGuard],
    loadChildren: () => import('./features/tasks/tasks.routes').then((m) => m.TASKS_ROUTES),
  },
  {
    path: 'admin/tasks',
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' },
    loadChildren: () => import('./features/tasks/tasks.routes').then((m) => m.ADMIN_TASKS_ROUTES),
  },
  {
    path: 'challenges',
    canActivate: [authGuard],
    loadChildren: () => import('./features/challenges/challenges.routes').then((m) => m.CHALLENGES_ROUTES),
  },
  {
    path: 'activity',
    canActivate: [userAreaGuard],
    loadChildren: () => import('./features/activity/activity.routes').then((m) => m.ACTIVITY_ROUTES),
  },
  {
    path: 'profile',
    canActivate: [userAreaGuard],
    loadChildren: () => import('./features/profile/profile.routes').then((m) => m.PROFILE_ROUTES),
  },
  {
    path: 'leaderboard',
    component: LeaderboardComponent,
    canActivate: [authGuard],
  },
  {
    path: 'admin/users',
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' },
    loadChildren: () => import('./features/profile/profile.routes').then((m) => m.ADMIN_USERS_ROUTES),
  },
  {
    path: 'admin/profile',
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' },
    loadChildren: () =>
      import('./features/profile/profile.routes').then((m) => m.ADMIN_PROFILE_ROUTES),
  },
  {
    path: 'admin/devices',
    canActivate: [authGuard, roleGuard],
    data: { role: 'ROLE_ADMIN' },
    loadChildren: () => import('./features/devices/devices.routes').then((m) => m.DEVICES_ROUTES),
  },
  {
    path: 'admin/trigger-rank',
    redirectTo: 'admin/profile',
    pathMatch: 'full',
  },
  {
    path: 'admin/trigger-game',
    redirectTo: 'admin/profile',
    pathMatch: 'full',
  },
  { path: 'unauthorized', component: UnauthorizedComponent },
  { path: '**', redirectTo: 'health' },
];
