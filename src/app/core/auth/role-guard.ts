import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { UserRole } from '../models/auth.model';

export const roleGuard: CanMatchFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const allowedRoles = route.data?.['roles'] as UserRole[] | undefined;
  const currentRole = authService.userRole();

  // Not logged in at all -> send to login
  if (!authService.isAuthenticated() || !currentRole) {
    return router.parseUrl('/login');
  }

  // Logged in, check if their role is allowed on this route
  if (allowedRoles && !allowedRoles.includes(currentRole)) {
    return router.parseUrl('/unauthorized');
  }

  return true;
};
                                                                                  