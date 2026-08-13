import { AuthService } from '../services/auth.service';

export function defaultAuthenticatedRoute(authService: AuthService): string {
  return authService.hasRole('ROLE_ADMIN') ? '/admin/dashboard' : '/dashboard';
}
