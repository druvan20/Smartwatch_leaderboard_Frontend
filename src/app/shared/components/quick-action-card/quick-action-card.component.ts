import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-quick-action-card',
  standalone: true,
  imports: [RouterLink, MatIconModule],
  templateUrl: './quick-action-card.component.html',
  styleUrl: './quick-action-card.component.scss',
})
export class QuickActionCardComponent {
  @Input({ required: true }) title = '';
  @Input({ required: true }) description = '';
  @Input({ required: true }) link = '/';
  @Input() icon = 'arrow_forward';
}
