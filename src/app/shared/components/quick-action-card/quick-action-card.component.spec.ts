import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { QuickActionCardComponent } from './quick-action-card.component';

describe('QuickActionCardComponent', () => {
  let fixture: ComponentFixture<QuickActionCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuickActionCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(QuickActionCardComponent);
    fixture.componentRef.setInput('title', 'Go');
    fixture.componentRef.setInput('description', 'Navigate');
    fixture.componentRef.setInput('link', '/activity');
    fixture.detectChanges();
  });

  it('renders link', () => {
    const link = fixture.nativeElement.querySelector('a');
    expect(link.getAttribute('href')).toContain('/activity');
  });
});
