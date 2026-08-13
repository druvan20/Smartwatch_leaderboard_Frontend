import { AuthService } from '../services/auth.service';
import { defaultAuthenticatedRoute } from './auth-routing';

describe('defaultAuthenticatedRoute', () => {
  it('routes admins to admin dashboard', () => {
    const auth = { hasRole: jasmine.createSpy('hasRole').and.returnValue(true) } as unknown as AuthService;
    expect(defaultAuthenticatedRoute(auth)).toBe('/admin/dashboard');
  });

  it('routes users to user dashboard', () => {
    const auth = { hasRole: jasmine.createSpy('hasRole').and.returnValue(false) } as unknown as AuthService;
    expect(defaultAuthenticatedRoute(auth)).toBe('/dashboard');
  });
});
