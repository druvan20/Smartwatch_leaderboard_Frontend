import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Store } from '@ngrx/store';
import { DecimalPipe } from '@angular/common';
import { selectUser } from '../../../core/state/auth/auth.selectors';
import { TelemetryService, TelemetryValidationError } from '../../../core/services/telemetry.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserProgressService } from '../../../core/services/user-progress.service';
import {
  SENSOR_FIELDS,
  STEP_GOAL,
  TelemetrySensorFormKey,
} from '../../../core/models/telemetry.models';
import { goalProgressPercent } from '../../../core/utils/step-chart.util';
import { stepCountValidator } from '../../../shared/validators/step-count.validator';
import { StepCountValidatorDirective } from '../../../shared/directives/step-count-validator.directive';
import { FormErrorDisplayComponent } from '../../../shared/components/form-error-display/form-error-display.component';

interface TelemetryFormControls {
  activityDate: FormControl<string>;
  stepCountValue: FormControl<number | null>;
  hrm: FormControl<number | null>;
  steps: FormControl<number | null>;
  respiratoryRate: FormControl<number | null>;
  bloodPressure: FormControl<number | null>;
  stress: FormControl<number | null>;
  vo2Max: FormControl<number | null>;
  hydration: FormControl<number | null>;
  hrv: FormControl<number | null>;
}

@Component({
  selector: 'app-telemetry-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    DecimalPipe,
    StepCountValidatorDirective,
    FormErrorDisplayComponent,
  ],
  templateUrl: './telemetry-form.component.html',
  styleUrl: './telemetry-form.component.scss',
})
export class TelemetryFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly telemetryService = inject(TelemetryService);
  private readonly userProgressService = inject(UserProgressService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly store = inject(Store);
  private readonly destroyRef = inject(DestroyRef);

  readonly user = this.store.selectSignal(selectUser);
  readonly sensorFields = SENSOR_FIELDS;
  readonly stepGoal = STEP_GOAL;
  readonly submitting = signal(false);
  readonly submitError = signal<string | null>(null);
  readonly deviceName = signal('Evening Watch 336');

  readonly form: FormGroup<TelemetryFormControls> = this.fb.group({
    activityDate: this.fb.nonNullable.control(this.todayIso(), Validators.required),
    stepCountValue: this.fb.control<number | null>(null, [Validators.required, stepCountValidator()]),
    hrm: this.fb.control<number | null>(72),
    steps: this.fb.control<number | null>(null),
    respiratoryRate: this.fb.control<number | null>(16),
    bloodPressure: this.fb.control<number | null>(118),
    stress: this.fb.control<number | null>(35),
    vo2Max: this.fb.control<number | null>(42),
    hydration: this.fb.control<number | null>(62),
    hrv: this.fb.control<number | null>(42),
  });

  constructor() {
    this.syncStepFields('stepCountValue', 'steps');

    const userId = this.user()?.id;
    if (userId) {
      this.userProgressService
        .getUserProgress(userId)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (p) => {
            this.deviceName.set(p.deviceName);
            const initialSteps = p.todaySteps > 0 ? p.todaySteps : null;
            if (initialSteps !== null) {
              this.form.patchValue(
                { stepCountValue: initialSteps, steps: initialSteps },
                { emitEvent: false },
              );
            }
          },
        });
    }
  }

  goalProgress(): number {
    return goalProgressPercent(Number(this.form.controls.stepCountValue.value ?? 0));
  }

  activeTags(): string[] {
    return SENSOR_FIELDS.filter((f) => {
      const v = this.form.controls[f.formKey].value;
      return v !== null && v !== undefined && !Number.isNaN(Number(v));
    }).map((f) => f.key);
  }

  sensorControl(key: TelemetrySensorFormKey): FormControl<number | null> {
    return this.form.controls[key];
  }

  adjustSteps(delta: number): void {
    const control = this.form.controls.stepCountValue;
    const next = Math.max(1, Number(control.value ?? 0) + delta);
    control.setValue(next);
    control.markAsDirty();
  }

  submit(): void {
    this.submitError.set(null);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const userId = this.user()?.id;
    if (!userId) return;

    const raw = this.form.getRawValue();
    const logValues: Record<string, number> = {};
    for (const field of SENSOR_FIELDS) {
      const val = Number(raw[field.formKey]);
      if (!Number.isNaN(val)) logValues[field.key] = val;
    }

    this.submitting.set(true);
    this.telemetryService
      .submitActivity(userId, {
        activityDate: raw.activityDate,
        stepCountValue: Number(raw.stepCountValue),
        logValues,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.toast.success(
            `${res.activity.stepCountValue.toLocaleString()} steps submitted for ${res.activity.activityDate}`,
            'Activity Logged!',
          );
          this.form.reset({
            activityDate: this.todayIso(),
            stepCountValue: null,
            hrm: 72,
            steps: null,
            respiratoryRate: 16,
            bloodPressure: 118,
            stress: 35,
            vo2Max: 42,
            hydration: 62,
            hrv: 42,
          });
          void this.router.navigate(['/activity']);
        },
        error: (err: unknown) => {
          if (err instanceof TelemetryValidationError) {
            for (const fe of err.fieldErrors) {
              const key = fe.field as keyof TelemetryFormControls;
              const control = this.form.controls[key];
              if (control) {
                control.setErrors({ server: fe.message });
                control.markAsTouched();
              }
            }
            this.submitError.set(err.serverMessage);
          } else {
            this.submitError.set(
              err instanceof Error ? err.message : 'Submission failed. Please try again.',
            );
          }
          this.submitting.set(false);
        },
        complete: () => this.submitting.set(false),
      });
  }

  private todayIso(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private syncStepFields(primary: 'stepCountValue', mirror: 'steps'): void {
    this.form.controls[primary].valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => {
        const n = Number(v);
        if (!Number.isNaN(n)) {
          this.form.controls[mirror].setValue(n, { emitEvent: false });
        }
      });

    this.form.controls[mirror].valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => {
        const n = Number(v);
        if (!Number.isNaN(n)) {
          this.form.controls[primary].setValue(n, { emitEvent: false });
        }
      });
  }
}
