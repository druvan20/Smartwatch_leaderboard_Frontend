import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-logo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="logo" [class.compact]="compact">
      <span class="logo-mark">SW</span>
      <span class="logo-text">Smartwatch LB</span>
    </div>
  `,
  styleUrl: './app-logo.component.scss',
})
export class AppLogoComponent {
  @Input() compact = false;
}
