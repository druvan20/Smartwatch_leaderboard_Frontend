import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { GlobalSearchService } from './global-search.service';
import { environment } from '../../../environments/environment';

describe('GlobalSearchService', () => {
  let service: GlobalSearchService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [GlobalSearchService],
    });
    service = TestBed.inject(GlobalSearchService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('returns empty for blank query', (done) => {
    service.search('   ').subscribe((res) => {
      expect(res.tasks).toEqual([]);
      expect(res.challenges).toEqual([]);
      done();
    });
  });

  it('combines task and challenge search', (done) => {
    service.search('run').subscribe((res) => {
      expect(res.tasks.length).toBe(1);
      expect(res.challenges.length).toBe(1);
      done();
    });

    const base = environment.apiBaseUrl;
    http.expectOne((r) => r.url === `${base}/task`).flush({ content: [{ id: 1, name: 'Run' }], totalElements: 1, totalPages: 1, page: 0, size: 8 });
    http.expectOne((r) => r.url === `${base}/challenge`).flush({ content: [{ id: 2, name: 'Run Cup' }], totalElements: 1, totalPages: 1, page: 0, size: 8 });
  });
});
