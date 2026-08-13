import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ChallengeFormComponent } from './challenge-form.component';
import { ChallengeService } from '../../../core/services/challenge.service';
import { TaskService } from '../../../core/services/task.service';
import { ToastService } from '../../../core/services/toast.service';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ChallengeFormComponent', () => {
  let fixture: ComponentFixture<ChallengeFormComponent>;
  const toast = { error: jasmine.createSpy('error'), success: jasmine.createSpy('success') };
  const challengeService = {
    getChallenge: jasmine.createSpy('getChallenge'),
    createChallenge: jasmine.createSpy('createChallenge').and.returnValue(of({ id: 1 })),
    updateChallenge: jasmine.createSpy('updateChallenge').and.returnValue(of({ id: 1 })),
    deleteChallenge: jasmine.createSpy('deleteChallenge').and.returnValue(of(void 0)),
  };
  const taskService = {
    getTasks: jasmine.createSpy('getTasks').and.returnValue(
      of({ content: [{ id: 1, name: 'T' }], totalElements: 1, totalPages: 1, page: 0, size: 100 }),
    ),
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChallengeFormComponent, NoopAnimationsModule],
      providers: [
        provideRouter([]),
        { provide: ChallengeService, useValue: challengeService },
        { provide: TaskService, useValue: taskService },
        { provide: ToastService, useValue: toast },
        { provide: ActivatedRoute, useValue: { paramMap: of(new Map()) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ChallengeFormComponent);
    fixture.detectChanges();
  });

  it('blocks invalid submit', () => {
    fixture.componentInstance.submit();
    expect(challengeService.createChallenge).not.toHaveBeenCalled();
  });

  it('rejects end date before start date', () => {
    fixture.componentInstance.form.patchValue({
      name: 'Run',
      description: 'Run daily',
      scope: 'FRIENDLY',
      taskId: 1,
      region: 'APAC',
      startAt: '2026-06-10',
      endAt: '2026-06-01',
      requiredTags: ['STEPS'],
    });
    fixture.componentInstance.submit();
    expect(toast.error).toHaveBeenCalled();
    expect(challengeService.createChallenge).not.toHaveBeenCalled();
  });

  it('requires region for REGIONAL scope', () => {
    fixture.componentInstance.form.patchValue({
      name: 'Run',
      description: 'Run daily',
      scope: 'REGIONAL',
      taskId: 1,
      region: '   ',
      startAt: '2026-01-01',
      endAt: '2026-12-31',
      requiredTags: ['STEPS'],
    });
    fixture.componentInstance.submit();
    expect(toast.error).toHaveBeenCalled();
  });

  it('sets scope pill and edit page title', () => {
    fixture.componentInstance.setScope('GLOBAL');
    expect(fixture.componentInstance.form.controls.scope.value).toBe('GLOBAL');
    fixture.componentInstance.isEdit = true;
    fixture.componentInstance.form.controls.name.setValue('Cup');
    expect(fixture.componentInstance.pageTitle).toContain('Cup');
  });

  it('surfaces save errors from API', () => {
    challengeService.createChallenge.and.returnValue(throwError(() => new Error('fail')));
    fixture.componentInstance.form.patchValue({
      name: 'Run',
      description: 'Run daily',
      scope: 'FRIENDLY',
      taskId: 1,
      region: 'APAC',
      startAt: '2026-01-01',
      endAt: '2026-12-31',
      requiredTags: ['STEPS'],
    });
    fixture.componentInstance.submit();
    expect(toast.error).toHaveBeenCalled();
    expect(fixture.componentInstance.loading).toBeFalse();
  });

  it('creates challenge when valid', () => {
    const form = fixture.componentInstance.form;
    form.patchValue({
      name: 'Run',
      description: 'Run daily',
      scope: 'FRIENDLY',
      taskId: 1,
      region: 'APAC',
      startAt: '2026-01-01',
      endAt: '2026-12-31',
      requiredTags: ['STEPS'],
    });
    fixture.componentInstance.submit();
    expect(challengeService.createChallenge).toHaveBeenCalled();
  });
});
