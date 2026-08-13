import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { UserProfileService } from './user-profile.service';
import { environment } from '../../../environments/environment';

describe('UserProfileService', () => {
  let service: UserProfileService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), UserProfileService],
    });
    service = TestBed.inject(UserProfileService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('updates user profile', () => {
    service
      .updateProfile(2, { fullName: 'Jane W', phone: '123', city: 'NYC', region: 'APAC' })
      .subscribe((u) => expect(u.fullName).toBe('Jane W'));
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/user/2/profile`);
    expect(req.request.method).toBe('PUT');
    req.flush({ id: 2, fullName: 'Jane W', email: 'j@x.com', phone: '123', city: 'NYC', region: 'APAC' });
  });
});
