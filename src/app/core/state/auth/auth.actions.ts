import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { SessionInfo, User } from '../../models/auth.models';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    'Set Session': props<{ session: SessionInfo; user: User }>(),
    'Clear Session': emptyProps(),
    'Hydrate From Storage': emptyProps(),
  },
});
