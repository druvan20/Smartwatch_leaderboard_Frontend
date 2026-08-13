import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { UserProgressService } from './user-progress.service';
import { environment } from '../../../environments/environment';

describe('UserProgressService', () => {
  let service: UserProgressService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), UserProgressService],
    });
    service = TestBed.inject(UserProgressService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('fetches user progress', () => {
    service.getUserProgress(1).subscribe((p) => expect(p.userId).toBe(1));
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/user/1`);
    expect(req.request.method).toBe('GET');
    req.flush({ userId: 1, totalPoints: 100, activities: [], rewards: [] });
  });
});
