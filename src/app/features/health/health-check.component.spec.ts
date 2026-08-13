import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { HealthCheckComponent } from './health-check.component';
import { HealthService } from '../../core/services/health.service';

describe('HealthCheckComponent', () => {
  let fixture: ComponentFixture<HealthCheckComponent>;
  let component: HealthCheckComponent;
  const healthService = {
    checkHealth: jasmine.createSpy(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthCheckComponent],
      providers: [{ provide: HealthService, useValue: healthService }],
    }).compileComponents();

    fixture = TestBed.createComponent(HealthCheckComponent);
    component = fixture.componentInstance;
  });

  it('loads UP status', () => {
    healthService.checkHealth.and.returnValue(of('UP'));
    fixture.detectChanges();
    expect(component.status).toBe('UP');
  });

  it('sets DOWN on error', () => {
    healthService.checkHealth.and.returnValue(throwError(() => new Error('down')));
    fixture.detectChanges();
    expect(component.status).toBe('DOWN');
  });
});
