import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { ChallengeDetailComponent } from './challenge-detail.component';
import { ChallengeService } from '../../../core/services/challenge.service';

describe('ChallengeDetailComponent', () => {
  let fixture: ComponentFixture<ChallengeDetailComponent>;
  const challengeService = {
    getChallenge: jasmine.createSpy(),
    getChallengeParticipants: jasmine.createSpy(),
  };

  beforeEach(async () => {
    challengeService.getChallenge.and.returnValue(
      of({ id: 1, name: 'C', description: 'd', scope: 'FRIENDLY', status: 'ACTIVE', taskId: 1, region: 'APAC', startAt: '', endAt: '', requiredTags: ['STEPS'] }),
    );
    challengeService.getChallengeParticipants.and.returnValue(
      of({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 5 }),
    );
    await TestBed.configureTestingModule({
      imports: [ChallengeDetailComponent],
      providers: [
        provideRouter([]),
        { provide: ChallengeService, useValue: challengeService },
        { provide: ActivatedRoute, useValue: { paramMap: of(new Map([['id', '1']])) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ChallengeDetailComponent);
    fixture.detectChanges();
  });

  it('loads challenge and participants', (done) => {
    fixture.componentInstance.vm$.subscribe((vm) => {
      if (!vm.loading && vm.challenge) {
        expect(vm.challenge.id).toBe(1);
        done();
      }
    });
  });
});
