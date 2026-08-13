import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';

export const TASKS_ROUTES: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./task-list/task-list.component').then((m) => m.TaskListComponent),
  },
  {
    path: ':id',
    canActivate: [authGuard],
    loadComponent: () => import('./task-detail/task-detail.component').then((m) => m.TaskDetailComponent),
  },
];

export const ADMIN_TASKS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./tasks-list/tasks-list.component').then((m) => m.TasksListComponent),
  },
  {
    path: 'new',
    loadComponent: () => import('./task-form/task-form.component').then((m) => m.TaskFormComponent),
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./task-form/task-form.component').then((m) => m.TaskFormComponent),
  },
];
