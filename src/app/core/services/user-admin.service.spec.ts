import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { UserAdminService } from './user-admin.service';
import { environment } from '../../../environments/environment';

describe('UserAdminService', () => {
  let service: UserAdminService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), UserAdminService],
    });
    service = TestBed.inject(UserAdminService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('loads paginated admin users', () => {
    service.getUsers({ page: 0, size: 10, region: 'APAC', sort: 'globalRank' }).subscribe();
    const req = httpMock.expectOne(
      (r) =>
        r.url === `${environment.apiBaseUrl}/admin/users` &&
        r.params.get('region') === 'APAC',
    );
    req.flush({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 10 });
  });
});
