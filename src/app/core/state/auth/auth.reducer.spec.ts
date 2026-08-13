import { AuthActions } from './auth.actions';
import { authReducer, initialAuthState } from './auth.reducer';

describe('authReducer', () => {
  it('sets session and user', () => {
    const session = { sessionId: 'sess-1', userId: 1, role: 'ROLE_USER' as const };
    const user = {
      id: 1,
      fullName: 'Jane',
      email: 'jane@example.com',
      phone: '123',
      city: 'City',
      region: 'APAC',
    };

    const state = authReducer(initialAuthState, AuthActions.setSession({ session, user }));
    expect(state.session).toEqual(session);
    expect(state.user).toEqual(user);
  });

  it('clears session', () => {
    const populated = {
      session: { sessionId: 'sess-1', userId: 1, role: 'ROLE_USER' as const },
      user: null,
    };
    const state = authReducer(populated, AuthActions.clearSession());
    expect(state).toEqual(initialAuthState);
  });
});
