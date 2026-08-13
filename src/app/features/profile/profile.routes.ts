import { Routes } from '@angular/router';
import { ProfileComponent } from './profile.component';
import { AdminProfileComponent } from './admin-profile/admin-profile.component';
import { AdminUsersListComponent } from './admin-users-list/admin-users-list.component';

export const PROFILE_ROUTES: Routes = [
  { path: '', component: ProfileComponent },
  { path: 'edit', component: ProfileComponent },
];

export const ADMIN_PROFILE_ROUTES: Routes = [{ path: '', component: AdminProfileComponent }];

export const ADMIN_USERS_ROUTES: Routes = [
  { path: '', component: AdminUsersListComponent },
  { path: ':userId', component: ProfileComponent },
  { path: ':userId/edit', component: ProfileComponent },
];
