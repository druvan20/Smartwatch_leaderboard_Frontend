import { Routes } from '@angular/router';

export const DEVICES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./device-list/device-list.component').then((m) => m.DeviceListComponent),
  },
  {
    path: 'new',
    loadComponent: () => import('./device-form/device-form.component').then((m) => m.DeviceFormComponent),
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./device-form/device-form.component').then((m) => m.DeviceFormComponent),
  },
];
