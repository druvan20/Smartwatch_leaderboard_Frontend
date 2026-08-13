import { Component, Input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivityItem } from '../../../core/models/telemetry.models';

@Component({
  selector: 'app-recent-activity-list',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './recent-activity-list.component.html',
  styleUrl: './recent-activity-list.component.scss',
})
export class RecentActivityListComponent {
  @Input() activities: ActivityItem[] = [];
  @Input() compact = false;
  readonly Math = Math;
}
