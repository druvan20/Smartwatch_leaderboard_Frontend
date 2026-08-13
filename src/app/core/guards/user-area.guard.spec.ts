import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { userAreaGuard } from './user-area.guard';
import { AuthService } from '../services/auth.service';

describe('userAreaGuard', () => {
  const authService = {
    isAuthenticated: jasmine.createSpy(),
    hasRole: jasmine.createSpy(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: authService }],
    });
  });

  it('redirects unauthenticated users to login', () => {
    authService.isAuthenticated.and.returnValue(false);
    const result = TestBed.runInInjectionContext(() => userAreaGuard({} as never, {} as never));
    expect(result).toEqual(TestBed.inject(Router).createUrlTree(['/login']));
  });

  it('redirects admins to admin dashboard', () => {
    authService.isAuthenticated.and.returnValue(true);
    authService.hasRole.and.callFake((role: string) => role === 'ROLE_ADMIN');
    const result = TestBed.runInInjectionContext(() => userAreaGuard({} as never, {} as never));
    expect(result).toEqual(TestBed.inject(Router).createUrlTree(['/admin/dashboard']));
  });

  it('allows normal users', () => {
    authService.isAuthenticated.and.returnValue(true);
    authService.hasRole.and.callFake((role: string) => role === 'ROLE_USER');
    const result = TestBed.runInInjectionContext(() => userAreaGuard({} as never, {} as never));
    expect(result).toBe(true);
  });
});
