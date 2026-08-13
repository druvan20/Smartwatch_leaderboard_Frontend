import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../services/auth.service';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  const authService = {
    getSessionId: jasmine.createSpy(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authService },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('adds X-Session-Id when session exists', () => {
    authService.getSessionId.and.returnValue('sess-abc');
    http.get('/protected').subscribe();
    const req = httpMock.expectOne('/protected');
    expect(req.request.headers.get('X-Session-Id')).toBe('sess-abc');
  });

  it('does not add header when session is missing', () => {
    authService.getSessionId.and.returnValue(null);
    http.get('/public').subscribe();
    const req = httpMock.expectOne('/public');
    expect(req.request.headers.has('X-Session-Id')).toBe(false);
  });
});
