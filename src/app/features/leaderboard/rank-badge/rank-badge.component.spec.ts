import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RankBadgeComponent } from './rank-badge.component';

describe('RankBadgeComponent', () => {
  let fixture: ComponentFixture<RankBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RankBadgeComponent] }).compileComponents();
    fixture = TestBed.createComponent(RankBadgeComponent);
    fixture.componentRef.setInput('rank', 1);
    fixture.detectChanges();
  });

  it('renders medal for top 3', () => {
    expect(fixture.nativeElement.querySelector('.medal')).toBeTruthy();
  });
});
