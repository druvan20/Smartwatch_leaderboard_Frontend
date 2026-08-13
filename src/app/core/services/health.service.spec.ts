import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HealthService } from './health.service';
import { environment } from '../../../environments/environment';

describe('HealthService', () => {
  let service: HealthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HealthService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(HealthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('returns UP when health endpoint reports UP', () => {
    service.checkHealth().subscribe((status) => expect(status).toBe('UP'));

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/health`);
    req.flush({ status: 'UP', timestamp: '2026-06-02T00:00:00.000Z' });
  });

  it('returns DOWN for non-UP status', () => {
    service.checkHealth().subscribe((status) => expect(status).toBe('DOWN'));

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/health`);
    req.flush({ status: 'DOWN', timestamp: '2026-06-02T00:00:00.000Z' });
  });
});
