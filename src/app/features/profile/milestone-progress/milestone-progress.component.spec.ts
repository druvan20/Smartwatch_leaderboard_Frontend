import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MilestoneProgressComponent } from './milestone-progress.component';

describe('MilestoneProgressComponent', () => {
  let fixture: ComponentFixture<MilestoneProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MilestoneProgressComponent] }).compileComponents();
    fixture = TestBed.createComponent(MilestoneProgressComponent);
    fixture.componentRef.setInput('milestone', {
      tier: 'Athlete',
      progressPercent: 40,
      pointsToNext: 800,
      nextTier: 'Champion',
    });
    fixture.componentRef.setInput('totalPoints', 3200);
    fixture.detectChanges();
  });

  it('shows tier and next milestone', () => {
    expect(fixture.nativeElement.textContent).toContain('Athlete');
    expect(fixture.nativeElement.textContent).toContain('Champion');
  });
});
