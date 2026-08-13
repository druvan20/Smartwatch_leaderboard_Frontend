import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideStore, Store } from '@ngrx/store';
import { AdminDashboardComponent } from './admin-dashboard.component';
import { authFeature } from '../../core/state/auth/auth.reducer';
import { AuthActions } from '../../core/state/auth/auth.actions';

describe('AdminDashboardComponent', () => {
  let fixture: ComponentFixture<AdminDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [provideRouter([]), provideStore({ [authFeature.name]: authFeature.reducer })],
    }).compileComponents();

    TestBed.inject(Store).dispatch(
      AuthActions.setSession({
        session: { sessionId: 's1', userId: 1, role: 'ROLE_ADMIN' },
        user: {
          id: 1,
          fullName: 'Alex Smith',
          email: 'alex@x.com',
          phone: '',
          city: '',
          region: 'APAC',
          role: 'ROLE_ADMIN',
        },
      }),
    );

    fixture = TestBed.createComponent(AdminDashboardComponent);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
