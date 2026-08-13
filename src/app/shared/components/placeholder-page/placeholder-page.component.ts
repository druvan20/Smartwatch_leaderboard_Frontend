import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-placeholder-page',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <section class="page-container">
      <mat-card class="app-card">
        <mat-card-header>
          <mat-card-title>{{ title }}</mat-card-title>
          <mat-card-subtitle>{{ subtitle }}</mat-card-subtitle>
        </mat-card-header>
      </mat-card>
    </section>
  `,
})
export class PlaceholderPageComponent {
  private readonly route = inject(ActivatedRoute);

  readonly title = this.route.snapshot.data['title'] ?? 'Coming Soon';
  readonly subtitle = this.route.snapshot.data['subtitle'] ?? 'This page will be implemented in next milestone.';
}
