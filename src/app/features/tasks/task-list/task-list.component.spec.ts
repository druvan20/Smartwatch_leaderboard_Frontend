import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { TaskListComponent } from './task-list.component';
import { TaskService } from '../../../core/services/task.service';
import { AuthService } from '../../../core/services/auth.service';

describe('TaskListComponent', () => {
  let fixture: ComponentFixture<TaskListComponent>;
  const taskService = { getUserTasks: jasmine.createSpy() };
  const authService = {
    getCurrentUser: jasmine.createSpy('getCurrentUser').and.returnValue({
      id: 2,
      fullName: 'Jane',
      email: 'j@x.com',
      phone: '',
      city: '',
      region: 'APAC',
      role: 'ROLE_USER' as const,
    }),
  };

  beforeEach(async () => {
    taskService.getUserTasks.and.returnValue(
      of({
        content: [
          {
            id: 1,
            name: 'T',
            description: 'd',
            targetSteps: 100,
            duration: 1,
            active: true,
            requiredTags: ['STEPS'],
            region: 'APAC',
            currentSteps: 50,
            progressPercent: 50,
            completed: false,
          },
        ],
        totalElements: 1,
        totalPages: 1,
        page: 0,
        size: 6,
        summary: { activeTasks: 1, completedTasks: 0, totalPoints: 25 },
      }),
    );
    await TestBed.configureTestingModule({
      imports: [TaskListComponent],
      providers: [provideRouter([]), { provide: TaskService, useValue: taskService }, { provide: AuthService, useValue: authService }],
    }).compileComponents();
    fixture = TestBed.createComponent(TaskListComponent);
    fixture.detectChanges();
  });

  it('loads user tasks and computes points', () => {
    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.componentInstance.getPoints({ targetSteps: 500 } as never)).toBe(50);
  });

  it('updates filter and loads more pages', () => {
    taskService.getUserTasks.and.returnValue(
      of({
        content: [{ id: 2, name: 'T2', description: 'd', targetSteps: 50, duration: 1, active: true, requiredTags: [], region: 'APAC', currentSteps: 0, progressPercent: 0, completed: false }],
        totalElements: 2,
        totalPages: 2,
        page: 1,
        size: 6,
        summary: { activeTasks: 2, completedTasks: 0, totalPoints: 10 },
      }),
    );
    fixture.componentInstance.setFilter('active');
    fixture.componentInstance.hasMore.set(true);
    fixture.componentInstance.loadMore();
    expect(fixture.componentInstance.pageIndex()).toBe(1);
  });

  it('changes sort field and toggles direction on same column', () => {
    fixture.componentInstance.onSortFieldChange('targetSteps');
    expect(fixture.componentInstance.sortColumn()).toBe('targetSteps');
    fixture.componentInstance.onSortFieldChange('targetSteps');
    expect(fixture.componentInstance.sortDir()).toBe('desc');
  });

  it('summary uses API summary when provided', () => {
    const summary = fixture.componentInstance.summary({
      content: [],
      summary: { activeTasks: 4, completedTasks: 2, totalPoints: 99 },
      totalElements: 0,
      totalPages: 0,
      page: 0,
      size: 6,
    });
    expect(summary.activeTasks).toBe(4);
  });

  it('loadMore does nothing when hasMore is false', () => {
    fixture.componentInstance.hasMore.set(false);
    fixture.componentInstance.loadMore();
    expect(fixture.componentInstance.pageIndex()).toBe(0);
  });

  it('shows completed status for finished tasks', () => {
    expect(
      fixture.componentInstance.statusFor({
        id: 1,
        name: 'Done',
        description: 'd',
        targetSteps: 100,
        duration: 1,
        active: true,
        requiredTags: ['STEPS'],
        region: 'APAC',
        currentSteps: 100,
        progressPercent: 100,
        completed: true,
      }),
    ).toBe('completed');
  });

  it('uses task points when provided and summarizes without API summary', () => {
    expect(fixture.componentInstance.getPoints({ targetSteps: 100, points: 42 } as never)).toBe(42);
    fixture.componentInstance.items.set([]);
    const summary = fixture.componentInstance.summary({
      content: [
        { active: true, completed: false, targetSteps: 100, currentSteps: 50, points: 10 },
        { active: false, completed: true, targetSteps: 200, currentSteps: 200 },
      ],
      totalElements: 2,
      totalPages: 1,
      page: 0,
      size: 6,
      summary: undefined,
    } as never);
    expect(summary.activeTasks).toBe(1);
    expect(summary.completedTasks).toBe(1);
    expect(summary.totalPoints).toBeGreaterThan(0);
  });
});
