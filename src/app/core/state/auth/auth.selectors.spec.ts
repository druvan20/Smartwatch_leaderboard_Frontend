import {
  selectIsAuthenticated,
  selectUserInitial,
  selectUserRole,
} from './auth.selectors';
import { initialAuthState } from './auth.reducer';

describe('auth selectors', () => {
  it('detects authenticated session', () => {
    const result = selectIsAuthenticated.projector({
      sessionId: 'sess-1',
      userId: 1,
      role: 'ROLE_USER',
    });
    expect(result).toBe(true);
  });

  it('returns user role', () => {
    const result = selectUserRole.projector({
      sessionId: 'sess-1',
      userId: 1,
      role: 'ROLE_ADMIN',
    });
    expect(result).toBe('ROLE_ADMIN');
  });

  it('returns user initial', () => {
    const result = selectUserInitial.projector({
      id: 1,
      fullName: 'Alex Smith',
      email: 'alex@example.com',
      phone: '1',
      city: 'City',
      region: 'APAC',
    });
    expect(result).toBe('A');
  });

  it('handles empty auth state', () => {
    expect(selectIsAuthenticated.projector(initialAuthState.session)).toBe(false);
    expect(selectUserRole.projector(null)).toBeNull();
    expect(selectUserInitial.projector(null)).toBe('U');
  });
});
