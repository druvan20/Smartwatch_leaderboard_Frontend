import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChallengeService } from './challenge.service';
import { environment } from '../../../environments/environment';

describe('ChallengeService', () => {
  let service: ChallengeService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ChallengeService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ChallengeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('fetches challenges without optional filters', () => {
    service.getChallenges().subscribe();
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/challenge`);
    expect(req.request.params.has('status')).toBe(false);
    req.flush({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 5 });
  });

  it('fetches paginated challenges with filters', () => {
    service.getChallenges({ page: 0, size: 5, status: 'active', scope: 'GLOBAL', search: 'run' }).subscribe();
    const req = httpMock.expectOne(
      (r) =>
        r.url === `${environment.apiBaseUrl}/challenge` &&
        r.params.get('status') === 'active' &&
        r.params.get('scope') === 'GLOBAL' &&
        r.params.get('search') === 'run',
    );
    req.flush({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 5 });
  });

  it('fetches challenge by id', () => {
    service.getChallenge(2).subscribe((c) => expect(c.id).toBe(2));
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/challenge/2`);
    req.flush({ id: 2, name: 'C', taskId: 1, scope: 'FRIENDLY', status: 'ACTIVE', region: 'APAC', startAt: '', endAt: '', requiredTags: [] });
  });

  it('fetches participants', () => {
    service.getChallengeParticipants(2, { page: 0, size: 5 }).subscribe();
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/challenge/2/user?page=0&size=5`);
    req.flush({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 5 });
  });

  it('creates and updates challenges', () => {
    const payload = {
      name: 'N',
      description: 'D',
      scope: 'FRIENDLY' as const,
      taskId: 1,
      region: 'APAC',
      startAt: '2026-01-01',
      endAt: '2026-12-31',
      requiredTags: ['STEPS'],
    };
    service.createChallenge(payload).subscribe((c) => expect(c.id).toBe(9));
    httpMock.expectOne(`${environment.apiBaseUrl}/challenge`).flush({ id: 9, ...payload });

    service.updateChallenge(9, payload).subscribe();
    httpMock.expectOne(`${environment.apiBaseUrl}/challenge/9`).flush({ id: 9, ...payload });
  });

  it('joins a challenge', () => {
    service.joinChallenge(1, 2).subscribe((r) => expect(r.message).toBeTruthy());
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/challenge/1/2`);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'Joined' });
  });

  it('deletes a challenge', () => {
    service.deleteChallenge(3).subscribe();
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/challenge/3`);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.responseType).toBe('text');
    req.flush('');
  });
});