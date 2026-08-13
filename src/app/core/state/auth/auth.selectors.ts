import { createSelector } from '@ngrx/store';
import { authFeature } from './auth.reducer';

export const { selectSession, selectUser } = authFeature;

export const selectIsAuthenticated = createSelector(
  selectSession,
  (session) => !!session?.sessionId,
);

export const selectUserRole = createSelector(selectSession, (session) => session?.role ?? null);

export const selectUserInitial = createSelector(selectUser, (user) =>
  user?.fullName?.charAt(0)?.toUpperCase() ?? 'U',
);
