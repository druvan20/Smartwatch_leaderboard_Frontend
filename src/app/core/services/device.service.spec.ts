import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DeviceService } from './device.service';
import { environment } from '../../../environments/environment';

describe('DeviceService', () => {
  let service: DeviceService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DeviceService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DeviceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('fetches devices without optional filters', () => {
    service.getDevices().subscribe();
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/device`);
    req.flush({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 5 });
  });

  it('searches users without search term', () => {
    service.searchUsers('').subscribe();
    httpMock.expectOne(`${environment.apiBaseUrl}/users`).flush([]);
  });

  it('fetches paginated devices with filters', () => {
    service.getDevices({ page: 0, size: 5, manufacturer: 'FitCo', tag: 'STEPS', search: 'watch' }).subscribe();
    const req = httpMock.expectOne(
      (r) =>
        r.url === `${environment.apiBaseUrl}/device` &&
        r.params.get('manufacturer') === 'FitCo' &&
        r.params.get('tag') === 'STEPS',
    );
    req.flush({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 5 });
  });

  it('fetches device by id', () => {
    service.getDevice(1).subscribe((d) => expect(d.id).toBe(1));
    httpMock.expectOne(`${environment.apiBaseUrl}/device/1`).flush({ id: 1, name: 'D', manufacturer: 'M', featureTags: [] });
  });

  it('creates updates and deletes devices', () => {
    const payload = { name: 'N', manufacturer: 'M', featureTags: ['STEPS'], assignedUserIds: [1] };
    service.createDevice(payload).subscribe((d) => expect(d.id).toBe(5));
    httpMock.expectOne(`${environment.apiBaseUrl}/device`).flush({ id: 5, name: 'N', manufacturer: 'M', featureTags: ['STEPS'] });

    service.updateDevice(5, payload).subscribe();
    httpMock.expectOne(`${environment.apiBaseUrl}/device/5`).flush({ id: 5, name: 'N', manufacturer: 'M', featureTags: ['STEPS'] });

    service.deleteDevice(5).subscribe();
    const delReq = httpMock.expectOne(`${environment.apiBaseUrl}/device/5`);
    expect(delReq.request.method).toBe('DELETE');
    expect(delReq.request.responseType).toBe('text');
    delReq.flush('');
  });

  it('searches users', () => {
    service.searchUsers('jane').subscribe((users) => expect(users.length).toBe(1));
    const req = httpMock.expectOne((r) => r.url === `${environment.apiBaseUrl}/users` && r.params.get('search') === 'jane');
    req.flush([{ id: 2, email: 'jane@x.com', fullName: 'Jane', phone: '', city: '', region: 'APAC', role: 'ROLE_USER' }]);
  });
});