import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section style="max-width:42rem; margin:5rem auto; padding:0 1.5rem; text-align:center;">
      <p style="margin:0; color:#A81813; font-weight:700; letter-spacing:.08em; font-size:.8rem;">403</p>
      <h1 style="margin:.75rem 0 0; color:#1A3668; font-size:2rem;">You don't have access to this area</h1>
      <p style="margin:.75rem 0 0; color:#5A6068;">
        @if (auth.userRole(); as role) {
          You're signed in as {{ role }}, which can't open this page. Ask an administrator if you need access.
        } @else {
          Sign in with an account that has access to this page.
        }
      </p>
      <div style="margin-top:1.75rem; display:flex; gap:.75rem; justify-content:center; flex-wrap:wrap;">
        <a
          routerLink="/properties"
          style="padding:.7rem 1.1rem; border-radius:.5rem; background:#1A3668; color:#fff; text-decoration:none; font-weight:600;">
          Browse properties
        </a>
        <a
          routerLink="/login"
          style="padding:.7rem 1.1rem; border-radius:.5rem; border:1px solid #E2DDD5; background:#fff; color:#1A3668; text-decoration:none; font-weight:600;">
          Sign in with another account
        </a>
      </div>
    </section>
  `,
})
export class Unauthorized {
  readonly auth = inject(AuthService);
}
