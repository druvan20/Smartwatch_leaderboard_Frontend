import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { RegisterComponent } from './register.component';
import { AuthService } from '../../../core/services/auth.service';

describe('RegisterComponent', () => {
  let fixture: ComponentFixture<RegisterComponent>;
  let component: RegisterComponent;
  const authService = {
    register: jasmine.createSpy(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authService }],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates component', () => {
    expect(component).toBeTruthy();
  });

  it('requires matching passwords', () => {
    component.form.setValue({
      fullName: 'Test User',
      email: 'test@example.com',
      phone: '1234567890',
      city: 'Bengaluru',
      region: 'APAC',
      password: 'Password@123',
      confirmPassword: 'Mismatch@123',
    });
    component.submit();
    expect(authService.register).not.toHaveBeenCalled();
  });

  it('exposes field validation messages', () => {
    component.form.controls.fullName.markAsTouched();
    component.form.controls.fullName.setValue('');
    expect(component.fieldError('fullName')).toContain('valid');
  });

  it('updates selected region chip', () => {
    component.selectRegion('EMEA');
    expect(component.form.controls.region.value).toBe('EMEA');
  });

  it('registers with valid form', () => {
    authService.register.and.returnValue(
      of({
        id: 10,
        fullName: 'Test User',
        email: 'test@example.com',
        phone: '1234567890',
        city: 'Bengaluru',
        region: 'APAC',
        role: 'ROLE_USER',
      }),
    );

    component.form.setValue({
      fullName: 'Test User',
      email: 'test@example.com',
      phone: '1234567890',
      city: 'Bengaluru',
      region: 'APAC',
      password: 'Password@123',
      confirmPassword: 'Password@123',
    });
    component.submit();
    expect(authService.register).toHaveBeenCalled();
  });
});
