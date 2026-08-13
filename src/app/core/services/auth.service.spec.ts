import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideStore } from '@ngrx/store';
import { AuthService } from './auth.service';
import { authFeature } from '../state/auth/auth.reducer';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ [authFeature.name]: authFeature.reducer }),
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('stores session id in browser after login', () => {
    service.login({ email: 'a@b.com', password: 'Password@1' }).subscribe((session) => {
      expect(session.sessionId).toBe('sess-1');
      expect(service.getSessionId()).toBe('sess-1');
      expect(service.getToken()).toBe('sess-1');
      expect(service.isAuthenticated()).toBe(true);
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush({
      sessionId: 'sess-1',
      accessToken: 'sess-1',
      tokenType: 'Session',
      user: {
        id: 1,
        fullName: 'Alex',
        email: 'a@b.com',
        phone: '1',
        city: 'City',
        region: 'APAC',
        role: 'ROLE_ADMIN',
      },
    });
  });

  it('clears token on logout', () => {
    localStorage.setItem(
      'sw_session',
      JSON.stringify({ sessionId: 'sess-1', userId: 1, role: 'ROLE_USER' }),
    );
    localStorage.setItem('sw_user', JSON.stringify({ id: 1, fullName: 'Jane' }));

    service.logout().subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/auth/logout`);
    req.flush({ message: 'ok' });
    expect(service.getSessionId()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('hydrates session from local storage on startup', () => {
    localStorage.setItem(
      'sw_session',
      JSON.stringify({ sessionId: 'sess-9', userId: 2, role: 'ROLE_USER' }),
    );
    localStorage.setItem(
      'sw_user',
      JSON.stringify({
        id: 2,
        fullName: 'Jane',
        email: 'jane@example.com',
        phone: '1',
        city: 'City',
        region: 'APAC',
      }),
    );

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ [authFeature.name]: authFeature.reducer }),
      ],
    });

    const hydrated = TestBed.inject(AuthService);
    expect(hydrated.getSessionId()).toBe('sess-9');
    expect(hydrated.getCurrentUser()?.fullName).toBe('Jane');
  });

  it('checks roles and token helpers', () => {
    localStorage.setItem(
      'sw_session',
      JSON.stringify({ sessionId: 'sess-1', userId: 1, role: 'ROLE_ADMIN' }),
    );
    localStorage.setItem('sw_user', JSON.stringify({ id: 1, fullName: 'Alex' }));

    expect(service.hasRole('ROLE_ADMIN')).toBe(true);
    expect(service.hasRole('ROLE_USER')).toBe(false);
    service.setToken('sess-updated');
    expect(service.getToken()).toBe('sess-updated');
    service.clearToken();
    expect(service.getToken()).toBeNull();
  });

  it('clears invalid persisted session data', () => {
    localStorage.setItem('sw_session', '{invalid');
    localStorage.setItem('sw_user', '{invalid');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ [authFeature.name]: authFeature.reducer }),
      ],
    });

    const hydrated = TestBed.inject(AuthService);
    expect(hydrated.getSessionId()).toBeNull();
  });

  it('updateStoredUser persists user when session exists', () => {
    localStorage.setItem(
      'sw_session',
      JSON.stringify({ sessionId: 'sess-1', userId: 2, role: 'ROLE_USER' }),
    );
    service.updateStoredUser({
      id: 2,
      fullName: 'Updated',
      email: 'u@x.com',
      phone: '1',
      city: 'City',
      region: 'APAC',
    });
    expect(service.getCurrentUser()?.fullName).toBe('Updated');
  });

  it('setToken no-ops without stored session', () => {
    service.setToken('ignored');
    expect(service.getToken()).toBeNull();
  });

  it('login uses accessToken when sessionId missing', () => {
    service.login({ email: 'a@b.com', password: 'Password@1' }).subscribe((session) => {
      expect(session.sessionId).toBe('token-only');
    });
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/auth/login`);
    req.flush({
      accessToken: 'token-only',
      tokenType: 'Session',
      user: {
        id: 3,
        fullName: 'Pat',
        email: 'p@x.com',
        phone: '1',
        city: 'City',
        region: 'APAC',
      },
    });
  });

  it('registers a user', () => {
    const payload = {
      fullName: 'New User',
      email: 'new@example.com',
      phone: '1234567890',
      city: 'Bengaluru',
      region: 'APAC',
      password: 'Password@123',
    };

    service.register(payload).subscribe((user) => {
      expect(user.email).toBe(payload.email);
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/auth/register`);
    req.flush({ id: 10, ...payload, role: 'ROLE_USER' });
  });
});
