import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { FormErrorDisplayComponent } from './form-error-display.component';

describe('FormErrorDisplayComponent', () => {
  let fixture: ComponentFixture<FormErrorDisplayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormErrorDisplayComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(FormErrorDisplayComponent);
  });

  it('shows required message when touched', () => {
    const control = new FormControl('', Validators.required);
    control.markAsTouched();
    fixture.componentRef.setInput('control', control);
    fixture.componentRef.setInput('label', 'Step count');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Step count is required');
  });

  it('shows server and numeric errors', () => {
    const control = new FormControl('x', () => ({ numeric: true }));
    control.setErrors({ server: 'Invalid from API', min: { min: 1, actual: 0 } });
    control.markAsTouched();
    fixture.componentRef.setInput('control', control);
    fixture.componentRef.setInput('label', 'Step');
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Invalid from API');
    expect(text).toContain('greater than 0');
  });
});
