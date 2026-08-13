import { Component, Input } from '@angular/core';
import { AuthBrandPanelComponent } from '../auth-brand-panel/auth-brand-panel.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [AuthBrandPanelComponent, ThemeToggleComponent],
  templateUrl: './auth-layout.component.html',
  styleUrl: './auth-layout.component.scss',
})
export class AuthLayoutComponent {
  @Input() mobileTitle = 'Track. Compete. Achieve.';
  @Input() mobileSubtitle = '';
}
