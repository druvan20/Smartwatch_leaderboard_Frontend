import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { DeviceFormComponent } from './device-form.component';
import { DeviceService } from '../../../core/services/device.service';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('DeviceFormComponent', () => {
  let fixture: ComponentFixture<DeviceFormComponent>;
  const deviceService = {
    getDevice: jasmine.createSpy(),
    createDevice: jasmine.createSpy('createDevice').and.returnValue(of({ id: 1 })),
    updateDevice: jasmine.createSpy(),
    searchUsers: jasmine.createSpy('searchUsers').and.returnValue(of([])),
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeviceFormComponent, NoopAnimationsModule],
      providers: [
        provideRouter([]),
        { provide: DeviceService, useValue: deviceService },
        { provide: ActivatedRoute, useValue: { paramMap: of(new Map()) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DeviceFormComponent);
    fixture.detectChanges();
  });

  it('requires valid form before submit', () => {
    fixture.componentInstance.submit();
    expect(deviceService.createDevice).not.toHaveBeenCalled();
  });

  it('toggles assigned users', () => {
    fixture.componentInstance.toggleUser(2, true);
    expect(fixture.componentInstance.isUserAssigned(2)).toBeTrue();
    fixture.componentInstance.toggleUser(2, false);
    expect(fixture.componentInstance.isUserAssigned(2)).toBeFalse();
  });

  it('creates device when valid', () => {
    fixture.componentInstance.form.patchValue({
      name: 'Watch',
      manufacturer: 'FitCo',
      featureTags: ['STEPS'],
      assignedUserIds: [1],
    });
    fixture.componentInstance.submit();
    expect(deviceService.createDevice).toHaveBeenCalled();
  });
});
