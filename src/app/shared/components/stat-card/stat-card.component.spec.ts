import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatCardComponent } from './stat-card.component';

describe('StatCardComponent', () => {
  let fixture: ComponentFixture<StatCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [StatCardComponent] }).compileComponents();
    fixture = TestBed.createComponent(StatCardComponent);
    fixture.componentRef.setInput('value', '100');
    fixture.componentRef.setInput('label', 'Points');
    fixture.componentRef.setInput('subtext', '+5%');
    fixture.componentRef.setInput('accent', 'blue');
    fixture.detectChanges();
  });

  it('renders stat values', () => {
    expect(fixture.nativeElement.textContent).toContain('100');
    expect(fixture.nativeElement.textContent).toContain('Points');
  });
});
