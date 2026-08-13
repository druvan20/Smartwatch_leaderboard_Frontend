import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/** Attaches X-Session-Id to protected API calls (session-based auth). */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const sessionId = authService.getSessionId();

  if (!sessionId) {
    return next(req);
  }

  const cloned = req.clone({
    setHeaders: {
      'X-Session-Id': sessionId,
    },
  });

  return next(cloned);
};
