import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, provideRouter } from '@angular/router';
import { roleGuard } from './role.guard';
import { AuthService } from '../services/auth.service';

describe('roleGuard', () => {
  const authService = {
    isAuthenticated: jasmine.createSpy(),
    hasRole: jasmine.createSpy(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService },
      ],
    });
  });

  it('redirects unauthenticated users to login', () => {
    authService.isAuthenticated.and.returnValue(false);
    const route = { data: { role: 'ROLE_ADMIN' } } as unknown as ActivatedRouteSnapshot;
    const result = TestBed.runInInjectionContext(() => roleGuard(route, {} as never));
    expect(result).toEqual(TestBed.inject(Router).createUrlTree(['/login']));
  });

  it('redirects users without required role to unauthorized', () => {
    authService.isAuthenticated.and.returnValue(true);
    authService.hasRole.and.returnValue(false);
    const route = { data: { role: 'ROLE_ADMIN' } } as unknown as ActivatedRouteSnapshot;
    const result = TestBed.runInInjectionContext(() => roleGuard(route, {} as never));
    expect(result).toEqual(TestBed.inject(Router).createUrlTree(['/unauthorized']));
  });

  it('allows users with required role', () => {
    authService.isAuthenticated.and.returnValue(true);
    authService.hasRole.and.returnValue(true);
    const route = { data: { role: 'ROLE_ADMIN' } } as unknown as ActivatedRouteSnapshot;
    const result = TestBed.runInInjectionContext(() => roleGuard(route, {} as never));
    expect(result).toBe(true);
  });
});
