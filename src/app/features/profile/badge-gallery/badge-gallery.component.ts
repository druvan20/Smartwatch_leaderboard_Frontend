import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { BadgeDefinition, EarnedBadge } from '../../../core/models/gamification.models';

@Component({
  selector: 'app-badge-gallery',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './badge-gallery.component.html',
  styleUrl: './badge-gallery.component.scss',
})
export class BadgeGalleryComponent {
  readonly earned = input<EarnedBadge[]>([]);
  readonly locked = input<BadgeDefinition[]>([]);
}
