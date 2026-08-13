import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { PlatformJobStatus } from '../../models/gamification.models';
import { UserProgressResponse } from '../../models/telemetry.models';

export const GamificationActions = createActionGroup({
  source: 'Gamification',
  events: {
    'Load Profile': props<{ userId: number }>(),
    'Load Profile Success': props<{ progress: UserProgressResponse }>(),
    'Load Profile Failure': emptyProps(),
    'Clear Profile': emptyProps(),
    'Set Platform Jobs': props<{ jobs: PlatformJobStatus }>(),
    'Trigger Game Success': props<{ message: string; badgesAwarded: number }>(),
  },
});
