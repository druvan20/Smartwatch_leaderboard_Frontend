import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BadgeGalleryComponent } from './badge-gallery.component';

describe('BadgeGalleryComponent', () => {
  let fixture: ComponentFixture<BadgeGalleryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BadgeGalleryComponent] }).compileComponents();
    fixture = TestBed.createComponent(BadgeGalleryComponent);
    fixture.componentRef.setInput('earned', [
      {
        name: 'Early Bird',
        description: 'Morning logs',
        color: 'orange',
        earnedAt: '2026-05-01',
        challengeName: 'Run',
      },
    ]);
    fixture.componentRef.setInput('locked', [
      { id: 'goal', name: 'Goal-Getter', description: 'Steps', color: 'blue' },
    ]);
    fixture.detectChanges();
  });

  it('renders earned and locked badges', () => {
    expect(fixture.nativeElement.textContent).toContain('Early Bird');
    expect(fixture.nativeElement.textContent).toContain('Goal-Getter');
  });
});
