import { Component, Input } from '@angular/core';
import { AppLogoComponent } from '../app-logo/app-logo.component';

@Component({
  selector: 'app-auth-brand-panel',
  standalone: true,
  imports: [AppLogoComponent],
  templateUrl: './auth-brand-panel.component.html',
  styleUrl: './auth-brand-panel.component.scss',
})
export class AuthBrandPanelComponent {
  @Input() mobileTitle = 'Track. Compete. Achieve.';
  @Input() mobileSubtitle = '';
}
