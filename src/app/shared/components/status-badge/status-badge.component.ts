import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskDisplayStatus } from '../../../core/utils/user-task-status.util';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="badge" [ngClass]="status">{{ label }}</span>`,
  styleUrl: './status-badge.component.scss',
})
export class StatusBadgeComponent {
  /** @deprecated Prefer displayStatus for user task cards */
  @Input() active = true;
  @Input() completed = false;
  @Input() displayStatus?: TaskDisplayStatus;

  get status(): TaskDisplayStatus {
    if (this.displayStatus) {
      return this.displayStatus;
    }
    if (this.completed) {
      return 'completed';
    }
    return this.active ? 'active' : 'inactive';
  }

  get label(): string {
    if (this.status === 'completed') return 'Completed';
    if (this.status === 'active') return 'Active';
    return 'Inactive';
  }
}
