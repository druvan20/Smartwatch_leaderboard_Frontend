import { CdkListbox, CdkOption, ListboxValueChangeEvent } from '@angular/cdk/listbox';
import { Component, forwardRef, Input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FEATURE_TAGS } from '../../../core/constants/feature-tags';

@Component({
  selector: 'app-feature-tag-selector',
  standalone: true,
  imports: [CdkListbox, CdkOption],
  templateUrl: './feature-tag-selector.component.html',
  styleUrl: './feature-tag-selector.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FeatureTagSelectorComponent),
      multi: true,
    },
  ],
})
export class FeatureTagSelectorComponent implements ControlValueAccessor {
  @Input() label = 'Feature Tags';
  readonly allTags = FEATURE_TAGS;
  selected = new Set<string>();
  disabled = false;

  private onChange: (value: string[]) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  get selectedValues(): string[] {
    return [...this.selected];
  }

  writeValue(value: string[] | null): void {
    this.selected = new Set(value ?? []);
  }

  registerOnChange(fn: (value: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onListboxChange(event: ListboxValueChangeEvent<string>): void {
    if (this.disabled) return;
    const values: string[] = Array.from(event.value);
    this.selected = new Set(values);
    this.onChange(values);
    this.onTouched();
  }

  isSelected(tag: string): boolean {
    return this.selected.has(tag);
  }
}
