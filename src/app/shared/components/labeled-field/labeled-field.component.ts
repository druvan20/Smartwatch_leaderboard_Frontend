import { Component, HostBinding, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlContainer, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-labeled-field',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './labeled-field.component.html',
  styleUrl: './labeled-field.component.scss',
  viewProviders: [
    {
      provide: ControlContainer,
      useFactory: () => inject(ControlContainer, { skipSelf: true }),
    },
  ],
})
export class LabeledFieldComponent {
  @Input() label = '';
  @Input() inputId = '';
  @Input() required = false;
  @Input() optional = false;
  @Input() hint = '';
  @Input() error = '';
  /** Use `pill` for oval auth-style inputs (login / signup). */
  @Input() fieldShape: 'rounded' | 'pill' = 'rounded';

  @HostBinding('class.labeled-field--pill')
  get isPill(): boolean {
    return this.fieldShape === 'pill';
  }
}
