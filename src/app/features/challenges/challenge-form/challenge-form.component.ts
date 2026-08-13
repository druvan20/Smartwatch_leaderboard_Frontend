import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { of, switchMap, tap } from 'rxjs';
import { ChallengeService } from '../../../core/services/challenge.service';
import { TaskService } from '../../../core/services/task.service';
import { CHALLENGE_SCOPES } from '../../../core/constants/feature-tags';
import { ChallengeScope } from '../../../core/models/challenge.models';
import { Task } from '../../../core/models/task.models';
import { FeatureTagSelectorComponent } from '../../../shared/components/feature-tag-selector/feature-tag-selector.component';
import { LabeledFieldComponent } from '../../../shared/components/labeled-field/labeled-field.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-challenge-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatIconModule,
    FeatureTagSelectorComponent,
    LabeledFieldComponent,
  ],
  templateUrl: './challenge-form.component.html',
  styleUrl: './challenge-form.component.scss',
})
export class ChallengeFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly challengeService = inject(ChallengeService);
  private readonly taskService = inject(TaskService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly scopes = CHALLENGE_SCOPES;
  readonly tasks = signal<Task[]>([]);
  isEdit = false;
  challengeId: number | null = null;
  loading = false;

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    scope: ['FRIENDLY' as ChallengeScope, Validators.required],
    taskId: [1, [Validators.required, Validators.min(1)]],
    region: ['APAC', Validators.required],
    startAt: ['', Validators.required],
    endAt: ['', Validators.required],
    requiredTags: [['STEPS'] as string[], Validators.required],
  });

  get pageTitle(): string {
    if (!this.isEdit) return 'Create New Challenge';
    const name = this.form.controls.name.value.trim();
    return name ? `Edit Challenge: ${name}` : 'Edit Challenge';
  }

  ngOnInit(): void {
    this.taskService
      .getTasks({ page: 0, size: 100, status: 'active' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((page) => this.tasks.set(page.content.filter((t) => t.active)));

    this.route.paramMap
      .pipe(
        tap((params) => {
          this.isEdit = !!params.get('id');
          this.challengeId = params.get('id') ? Number(params.get('id')) : null;
        }),
        switchMap((params) => {
          const id = params.get('id');
          if (!id) return of(null);
          return this.challengeService.getChallenge(Number(id));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((challenge) => {
        if (!challenge) return;
        this.form.patchValue({
          name: challenge.name,
          description: challenge.description,
          scope: challenge.scope,
          taskId: challenge.taskId,
          region: challenge.region,
          startAt: challenge.startAt.slice(0, 16),
          endAt: challenge.endAt.slice(0, 16),
          requiredTags: challenge.requiredTags,
        });
      });
  }

  setScope(scope: ChallengeScope): void {
    this.form.controls.scope.setValue(scope);
    this.form.controls.scope.markAsDirty();
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading) return;
    const start = new Date(this.form.controls.startAt.value);
    const end = new Date(this.form.controls.endAt.value);
    if (end <= start) {
      this.toast.error('End date must be after start date.');
      return;
    }
    if (this.form.controls.scope.value === 'REGIONAL' && !this.form.controls.region.value.trim()) {
      this.toast.error('Region is required for REGIONAL scope.');
      return;
    }
    this.loading = true;
    const payload = this.form.getRawValue();
    const req$ =
      this.isEdit && this.challengeId
        ? this.challengeService.updateChallenge(this.challengeId, payload)
        : this.challengeService.createChallenge(payload);
    req$.subscribe({
      next: () => this.router.navigate(['/challenges']),
      error: () => {
        this.loading = false;
        this.toast.error('Could not save challenge.');
      },
    });
  }

  deleteChallenge(): void {
    if (!this.challengeId || this.loading) return;
    if (!confirm('Delete this challenge? This cannot be undone.')) {
      return;
    }

    this.loading = true;
    this.challengeService.deleteChallenge(this.challengeId).subscribe({
      next: () => void this.router.navigate(['/challenges']),
      error: () => {
        this.loading = false;
        this.toast.error('Could not delete challenge.');
      },
    });
  }
}