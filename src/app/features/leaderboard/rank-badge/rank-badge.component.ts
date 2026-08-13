import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-rank-badge',
  standalone: true,
  template: `
    @if (rank <= 3) {
      <span class="medal" [attr.data-rank]="rank">{{ rank }}</span>
    } @else {
      <span class="plain">#{{ rank }}</span>
    }
  `,
  styles: `
    .medal {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2rem;
      height: 2rem;
      border-radius: 50%;
      font-weight: 700;
      font-size: 0.9rem;
      color: #1f2937;
    }
    .medal[data-rank='1'] {
      background: linear-gradient(135deg, #fcd34d, #f59e0b);
    }
    .medal[data-rank='2'] {
      background: linear-gradient(135deg, #e5e7eb, #9ca3af);
    }
    .medal[data-rank='3'] {
      background: linear-gradient(135deg, #fdba74, #ea580c);
    }
    .plain {
      font-weight: 600;
      color: var(--sw-text-muted);
    }
  `,
})
export class RankBadgeComponent {
  @Input({ required: true }) rank = 0;
}
