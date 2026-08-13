import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, computed, effect, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LabeledFieldComponent } from '../../shared/components/labeled-field/labeled-field.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Store } from '@ngrx/store';
import { selectUser, selectUserRole } from '../../core/state/auth/auth.selectors';
import { GamificationFacade } from '../../core/state/gamification/gamification.facade';
import { UserProfileService } from '../../core/services/user-profile.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { RecentActivityListComponent } from '../../shared/components/recent-activity-list/recent-activity-list.component';
import { BadgeGalleryComponent } from './badge-gallery/badge-gallery.component';
import { MilestoneProgressComponent } from './milestone-progress/milestone-progress.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    MatButtonModule,
    LabeledFieldComponent,
    MatIconModule,
    MatProgressSpinnerModule,
    BadgeGalleryComponent,
    MilestoneProgressComponent,
    RecentActivityListComponent,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly gamification = inject(GamificationFacade);
  private readonly userProfileService = inject(UserProfileService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly user = this.store.selectSignal(selectUser);
  readonly role = this.store.selectSignal(selectUserRole);
  readonly progress = this.gamification.progress;
  readonly loading = this.gamification.loading;
  readonly error = this.gamification.error;
  readonly saving = signal(false);
  readonly regions = ['APAC', 'EMEA', 'AMER', 'NA', 'SA'];

  readonly profileUserId = computed(() => {
    const param = this.route.snapshot.paramMap.get('userId');
    if (param) return Number(param);
    return this.user()?.id ?? 0;
  });

  readonly isAdminView = computed(() => !!this.route.snapshot.paramMap.get('userId'));
  readonly isEditing = computed(() => this.route.snapshot.routeConfig?.path?.includes('edit') ?? false);
  readonly isOwnProfile = computed(() => this.profileUserId() === this.user()?.id);

  readonly pageTitle = computed(() => {
    if (this.isAdminView()) {
      return this.isEditing() ? 'Edit User Profile' : 'User Profile';
    }
    return 'My Profile';
  });

  readonly profileForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.minLength(6)]],
    city: ['', [Validators.required, Validators.minLength(2)]],
    region: ['APAC', Validators.required],
  });

  constructor() {
    effect(() => {
      if (!this.isEditing() || !this.progress() || this.profileForm.dirty) {
        return;
      }
      this.patchFormFromProgress();
    });
  }

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.profileForm.markAsPristine();
      const userId = this.profileUserId();
      if (userId) {
        this.gamification.loadProfile(userId);
      }
    });

    this.destroyRef.onDestroy(() => this.gamification.clear());
  }

  patchFormFromProgress(): void {
    const p = this.progress();
    if (!p) return;
    this.profileForm.patchValue({
      fullName: p.fullName,
      phone: p.phone ?? '',
      city: p.city ?? '',
      region: p.region ?? 'APAC',
    });
  }

  startEdit(): void {
    if (this.isAdminView()) {
      void this.router.navigate(['/admin/users', this.profileUserId(), 'edit']);
      return;
    }
    void this.router.navigate(['/profile/edit']);
  }

  cancelEdit(): void {
    if (this.isAdminView()) {
      void this.router.navigate(['/admin/users', this.profileUserId()]);
      return;
    }
    void this.router.navigate(['/profile']);
  }

  fieldError(controlName: keyof typeof this.profileForm.controls, message: string): string {
    const control = this.profileForm.controls[controlName];
    return control.touched && control.invalid ? message : '';
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    const userId = this.profileUserId();
    if (!userId) return;

    this.saving.set(true);
    this.userProfileService.updateProfile(userId, this.profileForm.getRawValue()).subscribe({
      next: (updated) => {
        this.saving.set(false);
        this.toast.success('Profile updated successfully.');
        if (this.isOwnProfile()) {
          const current = this.user();
          if (current) {
            this.authService.updateStoredUser({ ...current, ...updated });
          }
        }
        this.gamification.loadProfile(userId);
        this.cancelEdit();
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Unable to save profile. Please try again.');
      },
    });
  }

  backToUsers(): void {
    void this.router.navigate(['/admin/users']);
  }

  initials(name: string): string {
    return name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }
}
