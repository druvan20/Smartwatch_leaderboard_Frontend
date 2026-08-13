import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { HealthService } from '../../core/services/health.service';

@Component({
  selector: 'app-health-check',
  standalone: true,
  imports: [MatCardModule, MatChipsModule, MatButtonModule],
  templateUrl: './health-check.component.html',
  styleUrl: './health-check.component.scss',
})
export class HealthCheckComponent implements OnInit {
  status: 'UP' | 'DOWN' = 'DOWN';
  loading = false;

  constructor(private readonly healthService: HealthService) {}

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading = true;
    this.healthService.checkHealth().subscribe({
      next: (status) => {
        this.status = status;
        this.loading = false;
      },
      error: () => {
        this.status = 'DOWN';
        this.loading = false;
      },
    });
  }
}
