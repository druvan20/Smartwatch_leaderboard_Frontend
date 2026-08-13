import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function stepCountValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = control.value;
    if (raw === null || raw === undefined || raw === '') {
      return { required: true };
    }
    const value = Number(raw);
    if (Number.isNaN(value)) {
      return { numeric: true };
    }
    if (value <= 0) {
      return { min: { min: 1, actual: value } };
    }
    return null;
  };
}
