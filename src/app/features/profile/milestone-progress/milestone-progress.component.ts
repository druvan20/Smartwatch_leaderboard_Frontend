import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MilestoneStatus } from '../../../core/models/gamification.models';

@Component({
  selector: 'app-milestone-progress',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './milestone-progress.component.html',
  styleUrl: './milestone-progress.component.scss',
})
export class MilestoneProgressComponent {
  readonly milestone = input.required<MilestoneStatus>();
  readonly totalPoints = input(0);
}
