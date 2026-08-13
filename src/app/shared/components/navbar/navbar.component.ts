import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Store } from '@ngrx/store';
import { AuthService } from '../../../core/services/auth.service';
import {
  selectIsAuthenticated,
  selectUser,
  selectUserInitial,
  selectUserRole,
} from '../../../core/state/auth/auth.selectors';
import { AppLogoComponent } from '../app-logo/app-logo.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { NavbarGlobalSearchComponent } from '../navbar-global-search/navbar-global-search.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatIconModule,
    AppLogoComponent,
    ThemeToggleComponent,
    NavbarGlobalSearchComponent,
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  private readonly authService = inject(AuthService);
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  readonly isLoggedIn = this.store.selectSignal(selectIsAuthenticated);
  readonly role = this.store.selectSignal(selectUserRole);
  readonly currentUser = this.store.selectSignal(selectUser);
  readonly userInitial = this.store.selectSignal(selectUserInitial);
  readonly mobileMenuOpen = signal(false);

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  logout(): void {
    this.closeMobileMenu();
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        this.authService.clearSession();
        this.router.navigate(['/login']);
      },
    });
  }
}
