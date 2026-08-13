import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { AdminUsersListComponent } from './admin-users-list.component';
import { UserAdminService } from '../../../core/services/user-admin.service';

describe('AdminUsersListComponent', () => {
  let fixture: ComponentFixture<AdminUsersListComponent>;
  let router: Router;
  const userAdminService = {
    getUsers: jasmine.createSpy('getUsers').and.returnValue(
      of({
        content: [{ id: 4, fullName: 'Druva', email: 'd@x.com', phone: '', region: 'APAC', totalPoints: 3267, globalRank: 1, badges: 1 }],
        totalElements: 1,
        totalPages: 1,
        page: 0,
        size: 10,
      }),
    ),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUsersListComponent],
      providers: [provideRouter([]), { provide: UserAdminService, useValue: userAdminService }],
    }).compileComponents();
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(AdminUsersListComponent);
    fixture.detectChanges();
  });

  it('updates search and pagination', () => {
    fixture.componentInstance.searchControl.setValue('dru');
    fixture.componentInstance.onPageChange({ pageIndex: 1, pageSize: 10, length: 20 } as never);
    expect(fixture.componentInstance.pageIndex()).toBe(1);
  });

  it('navigates to view and edit routes', () => {
    fixture.componentInstance.viewUser(4);
    expect(router.navigate).toHaveBeenCalledWith(['/admin/users', 4]);
    fixture.componentInstance.editUser(4);
    expect(router.navigate).toHaveBeenCalledWith(['/admin/users', 4, 'edit']);
  });
});
