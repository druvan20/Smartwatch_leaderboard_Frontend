import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../../core/services/auth.service';
import { AuthLayoutComponent } from '../../../shared/components/auth-layout/auth-layout.component';
import { LabeledFieldComponent } from '../../../shared/components/labeled-field/labeled-field.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatSelectModule,
    AuthLayoutComponent,
    LabeledFieldComponent,
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly regions = ['APAC', 'EMEA', 'AMER', 'NA', 'SA'];
  loading = false;
  hidePassword = true;

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(10)]],
    city: ['', [Validators.required, Validators.minLength(2)]],
    region: ['APAC'],
    password: [
      '',
      [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/)],
    ],
    confirmPassword: ['', [Validators.required]],
  });

  selectRegion(region: string): void {
    this.form.controls.region.setValue(region);
  }

  fieldError(controlName: 'fullName' | 'email' | 'phone' | 'city' | 'password'): string {
    const control = this.form.controls[controlName];
    if (!control.touched && !control.dirty) {
      return '';
    }
    if (control.invalid) {
      return 'Please enter a valid value.';
    }
    return '';
  }

  get confirmPasswordError(): string {
    const control = this.form.controls.confirmPassword;
    if (!control.touched && !control.dirty) {
      return '';
    }
    if (control.hasError('mismatch')) {
      return 'Passwords do not match.';
    }
    if (control.hasError('required')) {
      return 'Confirm password is required.';
    }
    return '';
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading) {
      return;
    }

    if (this.form.value.password !== this.form.value.confirmPassword) {
      this.form.controls.confirmPassword.setErrors({ mismatch: true });
      return;
    }

    this.loading = true;
    const { confirmPassword, ...payload } = this.form.getRawValue();
    void confirmPassword;

    this.authService.register(payload).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/login']);
      },
      error: () => {
        this.loading = false;
      },
    });
  }
}
