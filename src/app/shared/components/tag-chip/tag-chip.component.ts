import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-tag-chip',
  standalone: true,
  template: `<span class="tag">{{ label }}</span>`,
  styleUrl: './tag-chip.component.scss',
})
export class TagChipComponent {
  @Input({ required: true }) label = '';
}
