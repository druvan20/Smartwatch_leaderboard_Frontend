import { Routes } from '@angular/router';
import { UserActivityComponent } from './user-activity/user-activity.component';
import { TelemetryFormComponent } from './telemetry-form/telemetry-form.component';

export const ACTIVITY_ROUTES: Routes = [
  { path: '', component: UserActivityComponent },
  { path: 'log', component: TelemetryFormComponent },
];
