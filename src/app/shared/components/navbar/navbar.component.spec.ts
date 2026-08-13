import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { of, throwError } from 'rxjs';
import { NavbarComponent } from './navbar.component';
import { AuthService } from '../../../core/services/auth.service';
import { authFeature } from '../../../core/state/auth/auth.reducer';

describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarComponent>;
  const authService = {
    logout: jasmine.createSpy(),
    clearSession: jasmine.createSpy(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([]),
        provideStore({ [authFeature.name]: authFeature.reducer }),
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
  });

  it('creates navbar', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('clears session when logout fails', () => {
    authService.logout.and.returnValue(throwError(() => new Error('fail')));
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate');

    fixture.componentInstance.logout();
    expect(authService.clearSession).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  it('logs out and navigates to login', () => {
    authService.logout.and.returnValue(of(void 0));
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate');

    fixture.componentInstance.logout();
    expect(authService.logout).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  it('toggles and closes the mobile menu', () => {
    expect(fixture.componentInstance.mobileMenuOpen()).toBeFalse();
    fixture.componentInstance.toggleMobileMenu();
    expect(fixture.componentInstance.mobileMenuOpen()).toBeTrue();
    fixture.componentInstance.closeMobileMenu();
    expect(fixture.componentInstance.mobileMenuOpen()).toBeFalse();
  });
});
