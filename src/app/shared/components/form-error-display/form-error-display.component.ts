import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-form-error-display',
  standalone: true,
  template: `
    @if (showErrors()) {
      <ul class="error-list" role="alert">
        @for (msg of messages(); track msg) {
          <li>{{ msg }}</li>
        }
      </ul>
    }
  `,
  styles: `
    .error-list {
      margin: 0.25rem 0 0;
      padding-left: 1.1rem;
      color: var(--sw-danger, #d32f2f);
      font-size: 0.8rem;
    }
  `,
})
export class FormErrorDisplayComponent {
  @Input() control: AbstractControl | null = null;
  @Input() label = 'This field';

  showErrors(): boolean {
    const c = this.control;
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  messages(): string[] {
    const c = this.control;
    if (!c?.errors) return [];
    const msgs: string[] = [];
    if (c.errors['required']) msgs.push(`${this.label} is required.`);
    if (c.errors['numeric']) msgs.push(`${this.label} must be a number.`);
    if (c.errors['min']) msgs.push(`${this.label} must be greater than 0.`);
    if (c.errors['server']) msgs.push(String(c.errors['server']));
    return msgs;
  }
}
