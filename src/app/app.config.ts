import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideStore } from '@ngrx/store';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { authFeature } from './core/state/auth/auth.reducer';
import { gamificationFeature } from './core/state/gamification/gamification.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAnimations(),
    provideStore({
      [authFeature.name]: authFeature.reducer,
      [gamificationFeature.name]: gamificationFeature.reducer,
    }),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
  ],
};
