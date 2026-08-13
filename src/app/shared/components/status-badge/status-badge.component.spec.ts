import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatusBadgeComponent } from './status-badge.component';

describe('StatusBadgeComponent', () => {
  let fixture: ComponentFixture<StatusBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [StatusBadgeComponent] }).compileComponents();
    fixture = TestBed.createComponent(StatusBadgeComponent);
  });

  it('uses displayStatus when provided', () => {
    fixture.componentRef.setInput('displayStatus', 'completed');
    fixture.detectChanges();
    expect(fixture.componentInstance.label).toBe('Completed');
    expect(fixture.componentInstance.status).toBe('completed');
  });

  it('falls back to completed flag', () => {
    fixture.componentRef.setInput('completed', true);
    fixture.detectChanges();
    expect(fixture.componentInstance.status).toBe('completed');
  });

  it('falls back to active flag', () => {
    fixture.componentRef.setInput('active', true);
    fixture.componentRef.setInput('completed', false);
    fixture.detectChanges();
    expect(fixture.componentInstance.status).toBe('active');
    expect(fixture.componentInstance.label).toBe('Active');
  });

  it('shows inactive when not active', () => {
    fixture.componentRef.setInput('active', false);
    fixture.detectChanges();
    expect(fixture.componentInstance.status).toBe('inactive');
    expect(fixture.componentInstance.label).toBe('Inactive');
  });
});
