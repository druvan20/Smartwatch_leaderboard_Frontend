import { Component, Input } from '@angular/core';
@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [],
  templateUrl: './stat-card.component.html',
  styleUrl: './stat-card.component.scss',
})
export class StatCardComponent {
  @Input({ required: true }) value = '';
  @Input({ required: true }) label = '';
  @Input() subtext = '';
  @Input() accent: 'blue' | 'orange' | 'green' | 'purple' | 'yellow' = 'blue';
  @Input() compact = false;
}
