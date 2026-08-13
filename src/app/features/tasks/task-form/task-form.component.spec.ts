import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { TaskFormComponent } from './task-form.component';
import { TaskService } from '../../../core/services/task.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('TaskFormComponent', () => {
  let fixture: ComponentFixture<TaskFormComponent>;
  let component: TaskFormComponent;
  const taskService = {
    getTask: jasmine.createSpy(),
    createTask: jasmine.createSpy(),
    updateTask: jasmine.createSpy(),
    deleteTask: jasmine.createSpy(),
  };
  beforeEach(async () => {
    taskService.createTask.and.returnValue(of({ id: 9 }));
    await TestBed.configureTestingModule({
      imports: [TaskFormComponent, NoopAnimationsModule],
      providers: [
        provideRouter([]),
        { provide: TaskService, useValue: taskService },
        { provide: ActivatedRoute, useValue: { paramMap: of(new Map()) } },
        { provide: MatSnackBar, useValue: { open: jasmine.createSpy() } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TaskFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('validates before submit', () => {
    component.submit();
    expect(taskService.createTask).not.toHaveBeenCalled();
  });

  it('creates task when form is valid', () => {
    component.form.patchValue({
      name: 'Morning Walk',
      points: 50,
      targetSteps: 500,
      active: true,
      description: 'Complete daily steps goal',
      requiredTags: ['STEPS'],
      region: 'APAC',
      duration: 3,
    });
    component.submit();
    expect(taskService.createTask).toHaveBeenCalled();
  });

  it('adjusts target steps', () => {
    component.form.controls.targetSteps.setValue(10);
    component.adjustSteps(-5);
    expect(component.form.controls.targetSteps.value).toBe(5);
  });

  it('reports field errors when touched and invalid', () => {
    component.form.controls.name.markAsTouched();
    expect(component.fieldError('name', 'bad')).toBe('bad');
    component.form.controls.name.setValue('Valid name');
    expect(component.fieldError('name', 'bad')).toBe('');
  });

  it('shows edit title when name is set', () => {
    component.isEdit = true;
    component.form.controls.name.setValue('Morning Journey');
    expect(component.pageTitle).toBe('Edit Task: Morning Journey');
  });

  it('updates task in edit mode', () => {
    taskService.updateTask.and.returnValue(of({ id: 1 }));
    component.isEdit = true;
    component.taskId = 1;
    component.form.patchValue({
      name: 'Morning Walk',
      points: 50,
      targetSteps: 500,
      active: true,
      description: 'Complete daily steps goal',
      requiredTags: ['STEPS'],
      region: 'APAC',
      duration: 3,
    });
    component.submit();
    expect(taskService.updateTask).toHaveBeenCalledWith(1, jasmine.any(Object));
  });
});
