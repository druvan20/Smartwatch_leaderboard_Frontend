import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { TaskDetailComponent } from './task-detail.component';
import { TaskService } from '../../../core/services/task.service';
import { AuthService } from '../../../core/services/auth.service';

describe('TaskDetailComponent', () => {
  let fixture: ComponentFixture<TaskDetailComponent>;
  const taskService = {
    getTask: jasmine.createSpy('getTask'),
    getTaskParticipants: jasmine.createSpy('getTaskParticipants'),
    getUserTasks: jasmine.createSpy('getUserTasks'),
  };
  const authService = {
    getCurrentUser: jasmine.createSpy('getCurrentUser').and.returnValue({ id: 7 }),
  };

  beforeEach(async () => {
    taskService.getTask.and.returnValue(
      of({ id: 1, name: 'T', description: 'd', targetSteps: 100, duration: 1, active: true, requiredTags: ['STEPS'], region: 'APAC' }),
    );
    taskService.getTaskParticipants.and.returnValue(
      of({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 5 }),
    );
    taskService.getUserTasks.and.returnValue(
      of({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 100 }),
    );

    await TestBed.configureTestingModule({
      imports: [TaskDetailComponent],
      providers: [
        provideRouter([]),
        { provide: TaskService, useValue: taskService },
        { provide: AuthService, useValue: authService },
        { provide: ActivatedRoute, useValue: { paramMap: of(new Map([['id', '1']])) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TaskDetailComponent);
    fixture.detectChanges();
  });

  it('updates participant pagination', () => {
    fixture.componentInstance.onParticipantPage({ pageIndex: 1, pageSize: 10, length: 20 } as never);
    expect(fixture.componentInstance.participantPage).toBe(1);
    expect(fixture.componentInstance.participantSize).toBe(10);
  });

  it('chains task and participants via switchMap', (done) => {
    fixture.componentInstance.vm$.subscribe((vm) => {
      if (!vm.loading && vm.task) {
        expect(vm.task.id).toBe(1);
        expect(taskService.getUserTasks).toHaveBeenCalled();
        done();
      }
    });
  });

  it('statusFor uses user task when present', () => {
    const userTask = {
      id: 1,
      name: 'T',
      active: true,
      completed: true,
      currentSteps: 100,
      targetSteps: 100,
      progressPercent: 100,
    } as never;
    expect(fixture.componentInstance.statusFor(userTask, true)).toBe('completed');
    expect(fixture.componentInstance.statusFor(null, false)).toBe('inactive');
  });
});
