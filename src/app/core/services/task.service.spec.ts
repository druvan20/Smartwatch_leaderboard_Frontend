import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { environment } from '../../../environments/environment';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TaskService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('applies search, inactive status, and sort params', () => {
    service
      .getTasks({ page: 1, size: 10, search: 'walk', status: 'inactive', sort: 'name', sortDir: 'desc' })
      .subscribe();
    const req = httpMock.expectOne((r) => r.url.startsWith(`${environment.apiBaseUrl}/task`));
    expect(req.request.params.get('search')).toBe('walk');
    expect(req.request.params.get('status')).toBe('inactive');
    expect(req.request.params.get('sort')).toBe('name');
    req.flush({ content: [], totalElements: 0, totalPages: 0, page: 1, size: 10 });
  });

  it('fetches paginated tasks without optional query params', () => {
    service.getTasks().subscribe();
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/task`);
    expect(req.request.params.has('status')).toBe(false);
    req.flush({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 5 });
  });

  it('fetches paginated tasks', () => {
    service.getTasks({ page: 0, size: 5 }).subscribe((page) => expect(page.content.length).toBe(1));
    const req = httpMock.expectOne((r) => r.url.startsWith(`${environment.apiBaseUrl}/task`));
    req.flush({ content: [{ id: 1, name: 'T' }], totalElements: 1, totalPages: 1, page: 0, size: 5 });
  });

  it('fetches user task progress', () => {
    service.getUserTasks(2, { page: 0, size: 6, status: 'active' }).subscribe((page) => {
      expect(page.size).toBe(6);
    });
    const req = httpMock.expectOne((r) => r.url.includes('/user/2/task-progress'));
    expect(req.request.params.get('status')).toBe('active');
    req.flush({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 6 });
  });

  it('fetches task detail and participants', () => {
    service.getTask(1).subscribe((t) => expect(t.id).toBe(1));
    httpMock.expectOne(`${environment.apiBaseUrl}/task/1`).flush({ id: 1, name: 'T', description: 'd', targetSteps: 100, duration: 1, active: true, requiredTags: [], region: 'APAC' });

    service.getTaskParticipants(1, { page: 0, size: 5 }).subscribe();
    httpMock.expectOne(`${environment.apiBaseUrl}/task/1/user?page=0&size=5`).flush({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 5 });
  });

  it('updates and deletes a task', () => {
    const payload = {
      name: 'U',
      description: 'Desc',
      targetSteps: 100,
      points: 10,
      active: true,
      requiredTags: ['STEPS'],
      region: 'APAC',
      duration: 1,
    };
    service.updateTask(1, payload).subscribe((task) => expect(task.name).toBe('U'));
    const putReq = httpMock.expectOne(`${environment.apiBaseUrl}/task/1`);
    expect(putReq.request.method).toBe('PUT');
    putReq.flush({ id: 1, ...payload });

    service.deleteTask(1).subscribe();
    const delReq = httpMock.expectOne(`${environment.apiBaseUrl}/task/1`);
    expect(delReq.request.method).toBe('DELETE');
    expect(delReq.request.responseType).toBe('text');
    delReq.flush('');
  });

  it('creates a task', () => {
    const payload = {
      name: 'New',
      description: 'Desc',
      targetSteps: 100,
      points: 10,
      active: true,
      requiredTags: ['STEPS'],
      region: 'APAC',
      duration: 1,
    };
    service.createTask(payload).subscribe((task) => expect(task.id).toBe(6));
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/task`);
    expect(req.request.method).toBe('POST');
    req.flush({ id: 6, ...payload });
  });
});