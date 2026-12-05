import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="mx-auto max-w-2xl px-6 py-20 text-center">
      <p class="text-xs font-bold uppercase tracking-[0.08em] text-brand-terracotta-accent">403</p>
      <h1 class="mt-3 font-heading text-display text-brand-accent">You don't have access to this area</h1>
      <p class="mt-3 text-body-default text-ink-secondary">
        @if (auth.userRole(); as role) {
          You're signed in as {{ role }}, which can't open this page. Ask an administrator if you need access.
        } @else {
          Sign in with an account that has access to this page.
        }
      </p>
      <div class="mt-7 flex flex-wrap justify-center gap-3">
        <a
          routerLink="/properties"
          class="rounded-sm bg-brand-navy px-5 py-2.5 text-btn text-white transition hover:bg-brand-navy-hover">
          Browse properties
        </a>
        <a
          routerLink="/login"
          class="rounded-sm border border-border-subtle bg-surface-card px-5 py-2.5 text-btn text-brand-accent transition hover:bg-surface-subtle">
          Sign in with another account
        </a>
      </div>
    </section>
  `,
})
export class Unauthorized {
  readonly auth = inject(AuthService);
}
