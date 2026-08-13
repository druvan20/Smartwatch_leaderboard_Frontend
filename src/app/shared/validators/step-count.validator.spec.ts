import { FormControl } from '@angular/forms';
import { stepCountValidator } from './step-count.validator';

describe('stepCountValidator', () => {
  const validator = stepCountValidator();

  it('requires a value', () => {
    expect(validator(new FormControl(null))).toEqual({ required: true });
  });

  it('rejects non-numeric values', () => {
    expect(validator(new FormControl('abc'))).toEqual({ numeric: true });
  });

  it('rejects zero or negative values', () => {
    expect(validator(new FormControl(0))?.['min']).toBeDefined();
    expect(validator(new FormControl(-1))?.['min']).toBeDefined();
  });

  it('accepts positive numbers', () => {
    expect(validator(new FormControl(100))).toBeNull();
  });
});
