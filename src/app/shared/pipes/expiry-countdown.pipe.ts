import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'expiryCountdown',
  standalone: true,
})
export class ExpiryCountdownPipe implements PipeTransform {
  transform(endAt: string | Date | null | undefined): string {
    if (!endAt) {
      return 'Closed';
    }
    const end = new Date(endAt);
    if (Number.isNaN(end.getTime())) {
      return 'Closed';
    }
    const now = new Date();
    if (end <= now) {
      return 'Closed';
    }
    const diffMs = end.getTime() - now.getTime();
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (days <= 1) {
      const hours = Math.ceil(diffMs / (1000 * 60 * 60));
      return `Expires in ${hours}h`;
    }
    return `Expires in ${days}d`;
  }
}
