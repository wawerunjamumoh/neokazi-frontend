import { ApplicationConfig, inject, provideAppInitializer } from '@angular/core';
import { provideRouter,withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { authInterceptor } from './core/auth/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes,withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor])),
    // Runs GET /auth/me before the app renders its first route
    provideAppInitializer(() => {
      const authService = inject(AuthService);
      return authService.fetchMe();
    })
  ]
};
