import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { QuickActionCardComponent } from '../../shared/components/quick-action-card/quick-action-card.component';
import { selectUser } from '../../core/state/auth/auth.selectors';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [QuickActionCardComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
})
export class AdminDashboardComponent {
  private readonly store = inject(Store);
  readonly user = this.store.selectSignal(selectUser);

  greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }
}
