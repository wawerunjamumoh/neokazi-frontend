import { ApplicationConfig, inject, provideAppInitializer } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { IMAGE_LOADER } from '@angular/common';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { authInterceptor } from './core/auth/auth.interceptor';
import { provideClientHydration } from '@angular/platform-browser';
import { heroImageLoader } from './core/responsive-image-loader';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor])),
    // Runs GET /auth/me before the app renders its first route
    provideAppInitializer(() => {
      const authService = inject(AuthService);
      return authService.fetchMe();
    }),
    provideClientHydration(),
    // The hero image ships as fixed pre-generated WebP widths.
    { provide: IMAGE_LOADER, useValue: heroImageLoader },
  ],
};
