import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { TasksListComponent } from './tasks-list.component';
import { TaskService } from '../../../core/services/task.service';
import { ToastService } from '../../../core/services/toast.service';

describe('TasksListComponent', () => {
  let fixture: ComponentFixture<TasksListComponent>;
  const taskService = {
    getTasks: jasmine.createSpy(),
    deleteTask: jasmine.createSpy('deleteTask').and.returnValue(of(void 0)),
  };
  const toast = { success: jasmine.createSpy('success'), error: jasmine.createSpy('error') };

  beforeEach(async () => {
    taskService.getTasks.and.returnValue(
      of({
        content: [
          {
            id: 1,
            name: 'Morning Journey',
            description: 'Walk',
            targetSteps: 500,
            duration: 3,
            active: true,
            requiredTags: ['STEPS'],
            outcome: { reward: 'Level1' },
            region: 'APAC',
          },
        ],
        totalElements: 1,
        totalPages: 1,
        page: 0,
        size: 5,
      }),
    );

    await TestBed.configureTestingModule({
      imports: [TasksListComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: TaskService, useValue: taskService },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TasksListComponent);
    fixture.detectChanges();
  });

  it('renders admin tasks list', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('updates filters and loads more', () => {
    fixture.componentInstance.setStatusFilter('inactive');
    fixture.componentInstance.hasMore.set(true);
    fixture.componentInstance.loadMore();
    expect(fixture.componentInstance.pageIndex()).toBe(1);
    expect(fixture.componentInstance.getPoints({ targetSteps: 200 } as never)).toBe(20);
  });

  it('footerLabel shows zero tasks', () => {
    fixture.componentInstance.totalElements.set(0);
    expect(fixture.componentInstance.footerLabel()).toContain('0');
  });

  it('toggles sort column', () => {
    fixture.componentInstance.toggleSort('points');
    expect(fixture.componentInstance.sortColumn()).toBe('points');
    expect(fixture.componentInstance.sortDir()).toBe('asc');
    fixture.componentInstance.toggleSort('points');
    expect(fixture.componentInstance.sortDir()).toBe('desc');
  });

  it('deletes a task and reloads the list', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    fixture.componentInstance.deleteTask(1);
    expect(taskService.deleteTask).toHaveBeenCalledWith(1);
    expect(toast.success).toHaveBeenCalled();
  });
});