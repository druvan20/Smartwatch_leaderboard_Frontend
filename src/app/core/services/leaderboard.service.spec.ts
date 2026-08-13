import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { LeaderboardService } from './leaderboard.service';
import { environment } from '../../../environments/environment';

describe('LeaderboardService', () => {
  let service: LeaderboardService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), LeaderboardService],
    });
    service = TestBed.inject(LeaderboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('loads global leaderboard with pagination', () => {
    service.getGlobalLeaderboard({ page: 1, size: 10 }).subscribe((page) => {
      expect(page.page).toBe(1);
      expect(page.size).toBe(10);
    });
    const req = httpMock.expectOne(
      (r) =>
        r.url === `${environment.apiBaseUrl}/rankings` &&
        r.params.get('page') === '1' &&
        r.params.get('size') === '10',
    );
    req.flush({ content: [], totalElements: 0, totalPages: 0, size: 10, page: 1 });
  });

  it('loads challenge leaderboard with query flag', () => {
    service.getLeaderboard(2, { page: 0, size: 10 }).subscribe((page) => {
      expect(page.content).toEqual([]);
    });
    const req = httpMock.expectOne(
      (r) => r.url === `${environment.apiBaseUrl}/challenge/2/user` && r.params.get('leaderboard') === 'true',
    );
    req.flush({ content: [], totalElements: 0, totalPages: 0, size: 10, page: 0 });
  });

  it('loads global leaderboard without optional params', () => {
    service.getGlobalLeaderboard().subscribe((page) => expect(page).toBeTruthy());
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/rankings`);
    req.flush({ content: [], totalElements: 0, totalPages: 0, size: 10, page: 0 });
  });

  it('triggers ranking job', () => {
    service.triggerRanking().subscribe((res) => expect(res.recordsUpdated).toBeDefined());
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/rank`);
    req.flush({ message: 'done', recordsUpdated: 5 });
  });

  it('passes sort params to challenge leaderboard', () => {
    service.getLeaderboard(2, { sort: 'totalPoints', sortDir: 'desc' }).subscribe();
    const req = httpMock.expectOne(
      (r) =>
        r.params.get('sort') === 'totalPoints' &&
        r.params.get('sortDir') === 'desc',
    );
    req.flush({ content: [], totalElements: 0, totalPages: 0, size: 10, page: 0 });
  });
});
