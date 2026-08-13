import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { GamificationService } from './gamification.service';
import { environment } from '../../../environments/environment';

describe('GamificationService', () => {
  let service: GamificationService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), GamificationService],
    });
    service = TestBed.inject(GamificationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('triggers gamification job', () => {
    service.triggerGamification().subscribe((res) => expect(res.badgesAwarded).toBe(2));
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/game`);
    req.flush({ message: 'ok', badgesAwarded: 2 });
  });

  it('loads platform job status', () => {
    service.getPlatformJobs().subscribe((jobs) => expect(jobs.rank.status).toBe('Success'));
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/platform/jobs`);
    req.flush({
      rank: { lastRun: 'x', status: 'Success', detail: '20 records' },
      game: { lastRun: 'y', status: 'Success', detail: '12 badges' },
    });
  });
});
