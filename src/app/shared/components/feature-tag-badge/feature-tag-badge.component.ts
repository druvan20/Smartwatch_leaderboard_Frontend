import { Component, Input } from '@angular/core';
import { ChallengeScope } from '../../../core/models/challenge.models';

@Component({
  selector: 'app-feature-tag-badge',
  standalone: true,
  template: `<span class="badge" [class]="cssClass">{{ label }}</span>`,
  styleUrl: './feature-tag-badge.component.scss',
})
export class FeatureTagBadgeComponent {
  @Input({ required: true }) label = '';
  @Input() variant: 'tag' | ChallengeScope | 'status-active' | 'status-closed' = 'tag';

  get cssClass(): string {
    if (this.variant === 'GLOBAL') return 'scope-global';
    if (this.variant === 'REGIONAL') return 'scope-regional';
    if (this.variant === 'FRIENDLY') return 'scope-friendly';
    if (this.variant === 'status-active') return 'status-active';
    if (this.variant === 'status-closed') return 'status-closed';
    return 'tag-default';
  }
}
