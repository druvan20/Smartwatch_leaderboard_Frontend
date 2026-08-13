import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { of } from 'rxjs';
import { ChallengeListComponent } from './challenge-list.component';
import { ChallengeService } from '../../../core/services/challenge.service';
import { AuthService } from '../../../core/services/auth.service';
import { authReducer } from '../../../core/state/auth/auth.reducer';

describe('ChallengeListComponent', () => {
  let fixture: ComponentFixture<ChallengeListComponent>;
  const challengeService = {
    getChallenges: jasmine.createSpy(),
    joinChallenge: jasmine.createSpy('joinChallenge').and.returnValue(of({ message: 'ok' })),
    deleteChallenge: jasmine.createSpy('deleteChallenge').and.returnValue(of(void 0)),
  };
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
    challengeService.getChallenges.and.returnValue(
      of({
        content: [
          {
            id: 1,
            name: 'C',
            description: 'd',
            scope: 'FRIENDLY',
            status: 'ACTIVE',
            taskId: 1,
            region: 'APAC',
            startAt: '',
            endAt: '2099-01-01',
            requiredTags: ['STEPS'],
            compatible: true,
            joined: false,
          },
        ],
        totalElements: 1,
        totalPages: 1,
        page: 0,
        size: 5,
        summary: { activeChallenges: 1, joined: 0, completed: 0 },
      }),
    );
    await TestBed.configureTestingModule({
      imports: [ChallengeListComponent],
      providers: [
        provideRouter([]),
        provideStore({ auth: authReducer }),
        { provide: ChallengeService, useValue: challengeService },
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ChallengeListComponent);
    fixture.detectChanges();
  });

  it('renders challenges and joins', () => {
    fixture.componentInstance.joinChallenge(1);
    expect(challengeService.joinChallenge).toHaveBeenCalledWith(1, 2);
  });

  it('deletes a challenge after confirm', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    fixture.componentInstance.deleteChallenge(1);
    expect(challengeService.deleteChallenge).toHaveBeenCalledWith(1);
  });

  it('updates filters and infinite scroll page', () => {
    fixture.componentInstance.setStatusFilter('closed');
    fixture.componentInstance.hasMore.set(true);
    fixture.componentInstance.loadMore();
    expect(fixture.componentInstance.statusFilter()).toBe('closed');
    expect(fixture.componentInstance.pageIndex()).toBe(1);
  });

  it('summary prefers API summary when present', () => {
    fixture.componentInstance.items.set([]);
    const summary = fixture.componentInstance.summary({
      content: [],
      summary: { activeChallenges: 9, joined: 2, completed: 1 },
      totalElements: 0,
      totalPages: 0,
      page: 0,
      size: 6,
    });
    expect(summary.activeChallenges).toBe(9);
  });

  it('pageRange handles empty totals', () => {
    fixture.componentInstance.totalElements.set(0);
    expect(fixture.componentInstance.pageRange()).toContain('0');
  });

  it('loadMore is ignored without hasMore', () => {
    fixture.componentInstance.hasMore.set(false);
    fixture.componentInstance.loadMore();
    expect(fixture.componentInstance.pageIndex()).toBe(0);
  });

  it('toggles sort and scope filters', () => {
    fixture.componentInstance.toggleSort('name');
    expect(fixture.componentInstance.sortColumn()).toBe('name');
    fixture.componentInstance.setScopeFilter('FRIENDLY');
    expect(fixture.componentInstance.scopeFilter()).toBe('FRIENDLY');
    fixture.componentInstance.setScopeFilter('FRIENDLY');
    expect(fixture.componentInstance.scopeFilter()).toBe('');
  });
});