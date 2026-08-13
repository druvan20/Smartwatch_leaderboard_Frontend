import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { LabeledFieldComponent } from '../../../shared/components/labeled-field/labeled-field.component';
import { debounceTime, distinctUntilChanged, of, switchMap, tap } from 'rxjs';
import { DeviceService } from '../../../core/services/device.service';
import { MANUFACTURERS } from '../../../core/constants/feature-tags';
import { FeatureTagSelectorComponent } from '../../../shared/components/feature-tag-selector/feature-tag-selector.component';
import { User } from '../../../core/models/auth.models';

@Component({
  selector: 'app-device-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCheckboxModule,
    MatIconModule,
    FeatureTagSelectorComponent,
    LabeledFieldComponent,
  ],
  templateUrl: './device-form.component.html',
  styleUrl: './device-form.component.scss',
})
export class DeviceFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly deviceService = inject(DeviceService);
  private readonly destroyRef = inject(DestroyRef);

  readonly manufacturers = MANUFACTURERS;
  isEdit = false;
  deviceId: number | null = null;
  loading = false;
  users: User[] = [];

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    manufacturer: ['', Validators.required],
    featureTags: [[] as string[], Validators.required],
    assignedUserIds: [[] as number[]],
    userSearch: [''],
  });

  ngOnInit(): void {
    this.form.controls.userSearch.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((search) => this.loadUsers(search));

    this.loadUsers('');

    this.route.paramMap
      .pipe(
        tap((params) => {
          this.isEdit = !!params.get('id');
          this.deviceId = params.get('id') ? Number(params.get('id')) : null;
        }),
        switchMap((params) => {
          const id = params.get('id');
          if (!id) return of(null);
          return this.deviceService.getDevice(Number(id));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((device) => {
        if (!device) return;
        this.form.patchValue({
          name: device.name,
          manufacturer: device.manufacturer,
          featureTags: device.featureTags,
          assignedUserIds: device.assignedUserIds ?? [],
        });
      });
  }

  loadUsers(search: string): void {
    this.deviceService.searchUsers(search).subscribe((users) => (this.users = users));
  }

  toggleUser(userId: number, checked: boolean): void {
    const current = [...this.form.controls.assignedUserIds.value];
    if (checked && !current.includes(userId)) {
      current.push(userId);
    } else if (!checked) {
      const idx = current.indexOf(userId);
      if (idx >= 0) current.splice(idx, 1);
    }
    this.form.controls.assignedUserIds.setValue(current);
  }

  isUserAssigned(userId: number): boolean {
    return this.form.controls.assignedUserIds.value.includes(userId);
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    const { userSearch, ...payload } = this.form.getRawValue();
    void userSearch;
    const req$ =
      this.isEdit && this.deviceId
        ? this.deviceService.updateDevice(this.deviceId, payload)
        : this.deviceService.createDevice(payload);
    req$.subscribe({
      next: () =>
        void this.router.navigate(['/admin/devices'], {
          queryParams: this.isEdit ? {} : { created: '1' },
        }),
      error: () => (this.loading = false),
    });
  }
}