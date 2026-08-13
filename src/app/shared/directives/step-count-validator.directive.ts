import { Directive } from '@angular/core';
import { NG_VALIDATORS, Validator, AbstractControl, ValidationErrors } from '@angular/forms';
import { stepCountValidator } from '../validators/step-count.validator';

@Directive({
  selector: '[appStepCountValidator]',
  standalone: true,
  providers: [{ provide: NG_VALIDATORS, useExisting: StepCountValidatorDirective, multi: true }],
})
export class StepCountValidatorDirective implements Validator {
  private readonly fn = stepCountValidator();

  validate(control: AbstractControl): ValidationErrors | null {
    return this.fn(control);
  }
}
