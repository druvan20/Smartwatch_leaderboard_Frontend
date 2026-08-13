import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { DeviceListComponent } from './device-list.component';
import { DeviceService } from '../../../core/services/device.service';
import { ToastService } from '../../../core/services/toast.service';

describe('DeviceListComponent', () => {
  let fixture: ComponentFixture<DeviceListComponent>;
  const deviceService = {
    getDevices: jasmine.createSpy('getDevices'),
    deleteDevice: jasmine.createSpy('deleteDevice').and.returnValue(of(void 0)),
  };
  const toast = { success: jasmine.createSpy('success'), error: jasmine.createSpy('error') };

  beforeEach(async () => {
    deviceService.getDevices.and.returnValue(
      of({
        content: [{ id: 1, name: 'Watch', manufacturer: 'FitCo', featureTags: ['STEPS', 'HRM', 'GPS', 'SLEEP', 'VO2'] }],
        totalElements: 20,
        totalPages: 4,
        page: 0,
        size: 5,
      }),
    );
    await TestBed.configureTestingModule({
      imports: [DeviceListComponent],
      providers: [
        provideRouter([]),
        { provide: DeviceService, useValue: deviceService },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DeviceListComponent);
    fixture.detectChanges();
  });

  it('toggles sort column', () => {
    fixture.componentInstance.toggleSort('manufacturer');
    expect(fixture.componentInstance.sortColumn()).toBe('manufacturer');
    expect(fixture.componentInstance.sortMark('manufacturer')).toBe('↑');
  });

  it('deletes a device', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    fixture.componentInstance.deleteDevice(1);
    expect(deviceService.deleteDevice).toHaveBeenCalledWith(1);
    expect(toast.success).toHaveBeenCalled();
  });

  it('renders device list', () => {
    expect(fixture.componentInstance).toBeTruthy();
    fixture.componentInstance.manufacturer.set('FitCo');
    expect(fixture.componentInstance.manufacturer()).toBe('FitCo');
  });

  it('builds page numbers for pagination', () => {
    const pages = fixture.componentInstance.pageNumbers({
      content: [],
      totalElements: 20,
      totalPages: 4,
      page: 0,
      size: 5,
    });
    expect(pages).toEqual([0, 1, 2, 3]);
  });
});