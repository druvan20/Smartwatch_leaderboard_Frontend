import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecentActivityListComponent } from './recent-activity-list.component';

describe('RecentActivityListComponent', () => {
  let fixture: ComponentFixture<RecentActivityListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RecentActivityListComponent] }).compileComponents();
    fixture = TestBed.createComponent(RecentActivityListComponent);
  });

  it('shows empty state', () => {
    fixture.componentRef.setInput('activities', []);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No activity');
  });

  it('renders table rows', () => {
    fixture.componentRef.setInput('activities', [
      {
        id: 1,
        activityDate: '2026-05-26',
        stepCountValue: 9000,
        goalStatus: 'Near Goal',
        pointsEst: 90,
      },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('2026-05-26');
  });

  it('renders compact cards', () => {
    fixture.componentRef.setInput('activities', [
      { id: 1, activityDate: '2026-05-26', stepCountValue: 9000, goalStatus: 'Goal Met', pointsEst: 90 },
    ]);
    fixture.componentRef.setInput('compact', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.activity-card')).toBeTruthy();
  });
});
