import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/services/auth.service';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  const authService = {
    login: jasmine.createSpy(),
    hasRole: jasmine.createSpy('hasRole').and.callFake((role: string) => role === 'ROLE_USER'),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authService }],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates component', () => {
    expect(component).toBeTruthy();
  });

  it('does not submit invalid form', () => {
    component.submit();
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('submits valid credentials', () => {
    authService.login.and.returnValue(
      of({ sessionId: 'sess-1', userId: 1, role: 'ROLE_USER' as const }),
    );

    component.form.setValue({
      email: 'jane.wilson2@example.com',
      password: 'Password@123',
      rememberMe: true,
    });
    component.submit();

    expect(authService.login).toHaveBeenCalled();
  });

  it('exposes validation messages', () => {
    const email = component.form.controls.email;
    email.markAsTouched();
    email.setValue('');
    expect(component.emailError).toContain('required');

    const password = component.form.controls.password;
    password.markAsTouched();
    password.setValue('short');
    expect(component.passwordError.length).toBeGreaterThan(0);

    email.setValue('not-an-email');
    expect(component.emailError).toContain('valid');
  });

  it('submits valid admin credentials', () => {
    authService.hasRole.and.callFake((role: string) => role === 'ROLE_ADMIN');
    authService.login.and.returnValue(
      of({ sessionId: 'sess-admin', userId: 1, role: 'ROLE_ADMIN' as const }),
    );
    component.form.setValue({
      email: 'alex.smith1@example.com',
      password: 'Password@123',
      rememberMe: false,
    });
    component.submit();
    expect(authService.login).toHaveBeenCalled();
  });

  it('stops loading on login error', () => {
    authService.login.and.returnValue(throwError(() => new Error('fail')));
    component.form.setValue({
      email: 'jane.wilson2@example.com',
      password: 'Password@123',
      rememberMe: true,
    });
    component.submit();
    expect(component.loading).toBe(false);
  });
});
