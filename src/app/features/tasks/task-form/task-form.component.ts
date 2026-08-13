import { Component, DestroyRef, inject, OnInit } from '@angular/core';

import {

  AbstractControl,

  FormBuilder,

  ReactiveFormsModule,

  ValidationErrors,

  Validators,

} from '@angular/forms';

import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MatIconModule } from '@angular/material/icon';

import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { of, switchMap, tap } from 'rxjs';

import { TaskService } from '../../../core/services/task.service';

import { FeatureTagSelectorComponent } from '../../../shared/components/feature-tag-selector/feature-tag-selector.component';

import { LabeledFieldComponent } from '../../../shared/components/labeled-field/labeled-field.component';



function minTagsSelected(min: number) {

  return (control: AbstractControl): ValidationErrors | null => {

    const value = control.value as string[] | null | undefined;

    return value && value.length >= min ? null : { minTags: true };

  };

}



@Component({

  selector: 'app-task-form',

  standalone: true,

  imports: [

    ReactiveFormsModule,

    RouterLink,

    MatIconModule,

    MatSlideToggleModule,

    MatProgressSpinnerModule,

    MatSnackBarModule,

    FeatureTagSelectorComponent,

    LabeledFieldComponent,

  ],

  templateUrl: './task-form.component.html',

  styleUrl: './task-form.component.scss',

})

export class TaskFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly taskService = inject(TaskService);

  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);



  loading = false;

  isEdit = false;

  taskId: number | null = null;



  readonly form = this.fb.nonNullable.group({

    name: ['', [Validators.required, Validators.minLength(3)]],

    points: [50, [Validators.required, Validators.min(1)]],

    targetSteps: [500, [Validators.required, Validators.min(1)]],

    active: [true],

    description: ['', [Validators.required, Validators.minLength(10)]],

    requiredTags: [['STEPS'] as string[], [minTagsSelected(1)]],

    region: ['APAC', Validators.required],

    duration: [3, [Validators.required, Validators.min(1)]],

  });



  get pageTitle(): string {

    if (!this.isEdit) return 'Create New Task';

    const name = this.form.controls.name.value.trim();

    return name ? `Edit Task: ${name}` : 'Edit Task';

  }



  ngOnInit(): void {

    this.route.paramMap

      .pipe(

        tap((params) => {

          const id = params.get('id');

          this.isEdit = !!id;

          this.taskId = id ? Number(id) : null;

        }),

        switchMap((params) => {

          const id = params.get('id');

          if (!id) return of(null);

          return this.taskService.getTask(Number(id));

        }),

        takeUntilDestroyed(this.destroyRef),

      )

      .subscribe({

        next: (task) => {

          if (!task) return;

          this.form.patchValue({

            name: task.name,

            points: task.points ?? Math.round(task.targetSteps / 10),

            targetSteps: task.targetSteps,

            active: task.active,

            description: task.description,

            requiredTags: task.requiredTags,

            region: task.region,

            duration: task.duration,

          });

        },

        error: () => {

          this.snackBar.open('Unable to load task.', 'Dismiss', { duration: 4000 });

          void this.router.navigate(['/admin/tasks']);

        },

      });

  }



  fieldError(controlName: keyof typeof this.form.controls, message: string): string {

    const control = this.form.controls[controlName];

    return control.touched && control.invalid ? message : '';

  }



  adjustSteps(delta: number): void {

    const control = this.form.controls.targetSteps;

    const next = Math.max(1, Number(control.value) + delta);

    control.setValue(next);

    control.markAsTouched();

  }



  submit(): void {

    this.form.markAllAsTouched();

    if (this.form.invalid || this.loading) return;



    this.loading = true;

    const payload = this.form.getRawValue();

    const request$ =

      this.isEdit && this.taskId

        ? this.taskService.updateTask(this.taskId, payload)

        : this.taskService.createTask(payload);



    request$.subscribe({

      next: () => {

        this.loading = false;

        void this.router.navigate(['/admin/tasks'], {

          queryParams: this.isEdit ? { updated: '1' } : { created: '1' },

        });

      },

      error: () => {

        this.loading = false;

        this.snackBar.open('Could not save task. Check your connection and try again.', 'Dismiss', {

          duration: 5000,

        });

      },

    });

  }



  deleteTask(): void {
    if (!this.taskId || this.loading) return;
    if (!confirm('Delete this task? This cannot be undone.')) {
      return;
    }

    this.loading = true;

    this.taskService.deleteTask(this.taskId).subscribe({

      next: () => void this.router.navigate(['/admin/tasks']),

      error: () => {

        this.loading = false;

        this.snackBar.open('Could not delete task.', 'Dismiss', { duration: 4000 });

      },

    });

  }

}
