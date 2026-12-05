import { TestBed } from '@angular/core/testing';
import { provideRouter, Route, UrlTree } from '@angular/router';
import { roleGuard } from './role-guard';
import { AuthService } from './auth.service';

describe('roleGuard', () => {
  const route = { data: { roles: ['ADMIN'] } } as Route;

  function runGuard(auth: { isAuthenticated: boolean; userRole: string | null }) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: () => auth.isAuthenticated,
            userRole: () => auth.userRole,
          },
        },
      ],
    });

    const snapshot = {} as Parameters<typeof roleGuard>[2];
    return TestBed.runInInjectionContext(() => roleGuard(route, [], snapshot));
  }

  it('redirects anonymous visitors to /login', () => {
    const result = runGuard({ isAuthenticated: false, userRole: null });
    expect((result as UrlTree).toString()).toBe('/login');
  });

  it('redirects authenticated users without a role to /login', () => {
    const result = runGuard({ isAuthenticated: true, userRole: null });
    expect((result as UrlTree).toString()).toBe('/login');
  });

  it('redirects users whose role is not allowed to /unauthorized', () => {
    const result = runGuard({ isAuthenticated: true, userRole: 'AGENT' });
    expect((result as UrlTree).toString()).toBe('/unauthorized');
  });

  it('allows users with an allowed role', () => {
    expect(runGuard({ isAuthenticated: true, userRole: 'ADMIN' })).toBe(true);
  });
});
