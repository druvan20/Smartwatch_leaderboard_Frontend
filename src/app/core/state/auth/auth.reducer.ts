import { createFeature, createReducer, on } from '@ngrx/store';
import { SessionInfo, User } from '../../models/auth.models';
import { AuthActions } from './auth.actions';

export interface AuthState {
  session: SessionInfo | null;
  user: User | null;
}

export const initialAuthState: AuthState = {
  session: null,
  user: null,
};

export const authFeature = createFeature({
  name: 'auth',
  reducer: createReducer(
    initialAuthState,
    on(AuthActions.setSession, (state, { session, user }) => ({
      ...state,
      session,
      user,
    })),
    on(AuthActions.clearSession, () => initialAuthState),
  ),
});

export const {
  name: authFeatureKey,
  reducer: authReducer,
  selectAuthState,
  selectSession,
  selectUser,
} = authFeature;
