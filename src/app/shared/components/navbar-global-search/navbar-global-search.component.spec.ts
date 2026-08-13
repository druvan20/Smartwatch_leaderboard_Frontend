import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { of, throwError } from 'rxjs';
import { NavbarGlobalSearchComponent } from './navbar-global-search.component';
import { TaskService } from '../../../core/services/task.service';
import { ChallengeService } from '../../../core/services/challenge.service';
import { AuthService } from '../../../core/services/auth.service';
import { authFeature } from '../../../core/state/auth/auth.reducer';

describe('NavbarGlobalSearchComponent', () => {
  let fixture: ComponentFixture<NavbarGlobalSearchComponent>;
  let router: Router;
  const taskService = { getTasks: jasmine.createSpy('getTasks'), getUserTasks: jasmine.createSpy('getUserTasks') };
  const challengeService = { getChallenges: jasmine.createSpy('getChallenges') };
  const authService = { getCurrentUser: jasmine.createSpy('getCurrentUser').and.returnValue({ id: 2 }) };

  beforeEach(async () => {
    taskService.getTasks.and.returnValue(
      of({ content: [{ id: 1, name: 'Morning Walk', description: 'Steps' }], totalElements: 1, totalPages: 1, page: 0, size: 8 }),
    );
    taskService.getUserTasks.and.returnValue(
      of({ content: [{ id: 2, name: 'User Task', description: 'd' }], totalElements: 1, totalPages: 1, page: 0, size: 8, summary: {} }),
    );
    challengeService.getChallenges.and.returnValue(
      of({
        content: [{ id: 3, name: 'Summer Run', description: 'Run', scope: 'GLOBAL' }],
        totalElements: 1,
        totalPages: 1,
        page: 0,
        size: 8,
        summary: { activeChallenges: 1, joined: 0, completed: 0 },
      }),
    );

    await TestBed.configureTestingModule({
      imports: [NavbarGlobalSearchComponent],
      providers: [
        provideRouter([]),
        provideStore({ [authFeature.name]: authFeature.reducer }),
        { provide: TaskService, useValue: taskService },
        { provide: ChallengeService, useValue: challengeService },
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarGlobalSearchComponent);
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture.detectChanges();
  });

  it('creates search input', () => {
    expect(fixture.nativeElement.querySelector('.search-input')).toBeTruthy();
  });

  it('queries tasks and challenges together after debounce', fakeAsync(() => {
    fixture.componentInstance.query.setValue('run');
    fixture.detectChanges();
    tick(300);
    fixture.detectChanges();
    expect(taskService.getUserTasks).toHaveBeenCalled();
    expect(challengeService.getChallenges).toHaveBeenCalled();
    expect(fixture.componentInstance.results().length).toBe(2);
    expect(fixture.componentInstance.showPanel()).toBeTrue();
  }));

  it('navigates to challenge detail on select', fakeAsync(() => {
    fixture.componentInstance.selectResult({
      type: 'challenge',
      id: 9,
      name: 'C',
      subtitle: 'Challenge',
    });
    expect(router.navigate).toHaveBeenCalledWith(['/challenges', 9]);
  }));

  it('shows error state when APIs fail', fakeAsync(() => {
    challengeService.getChallenges.and.returnValue(throwError(() => new Error('fail')));
    fixture.componentInstance.query.setValue('err');
    fixture.detectChanges();
    tick(300);
    fixture.detectChanges();
    expect(fixture.componentInstance.error()).toBeTrue();
  }));
});
