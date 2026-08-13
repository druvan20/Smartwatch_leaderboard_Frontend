import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'mask', standalone: true })
export class MaskPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '—';

    if (value.includes('@')) {
      const [local, domain] = value.split('@');
      if (!domain) return value;
      const visible = local.slice(0, Math.min(2, local.length));
      return `${visible}***@${domain}`;
    }

    const digits = value.replace(/\D/g, '');
    if (digits.length >= 6) {
      const prefix = value.slice(0, Math.min(6, value.length));
      const suffix = digits.slice(-4);
      return `${prefix}***${suffix}`;
    }

    if (value.length <= 4) return '****';
    return `${value.slice(0, 2)}***${value.slice(-2)}`;
  }
}
