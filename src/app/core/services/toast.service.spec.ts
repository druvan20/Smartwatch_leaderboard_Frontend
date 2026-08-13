import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  const snackBar = { open: jasmine.createSpy() };
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ToastService, { provide: MatSnackBar, useValue: snackBar }],
    });
    service = TestBed.inject(ToastService);
    snackBar.open.calls.reset();
  });

  it('shows success toast', () => {
    service.success('Saved', 'Done');
    expect(snackBar.open).toHaveBeenCalledWith('Done: Saved', 'Dismiss', jasmine.objectContaining({ panelClass: ['toast-success'] }));
  });

  it('shows success without title', () => {
    service.success('Saved');
    expect(snackBar.open).toHaveBeenCalledWith('Saved', 'Dismiss', jasmine.any(Object));
  });

  it('shows error toast', () => {
    service.error('Failed');
    expect(snackBar.open).toHaveBeenCalledWith('Failed', 'Dismiss', jasmine.objectContaining({ panelClass: ['toast-error'] }));
  });
});
