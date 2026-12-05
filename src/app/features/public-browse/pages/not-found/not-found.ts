import { Component, inject, RESPONSE_INIT } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="mx-auto max-w-2xl px-6 py-20 text-center">
      <p class="text-xs font-bold uppercase tracking-[0.08em] text-brand-terracotta-accent">404</p>
      <h1 class="mt-3 font-heading text-display text-brand-accent">We couldn't find that page</h1>
      <p class="mt-3 text-body-default text-ink-secondary">
        The link may be broken, or the listing you're looking for is no longer available.
      </p>
      <div class="mt-7 flex flex-wrap justify-center gap-3">
        <a
          routerLink="/properties"
          class="rounded-sm bg-brand-navy px-5 py-2.5 text-btn text-white transition hover:bg-brand-navy-hover">
          Browse properties
        </a>
        <a
          routerLink="/"
          class="rounded-sm border border-border-subtle bg-surface-card px-5 py-2.5 text-btn text-brand-accent transition hover:bg-surface-subtle">
          Back home
        </a>
      </div>
    </section>
  `,
})
export class NotFound {
  constructor() {
    // When rendered on the server, answer with a real 404 so crawlers and
    // uptime checks don't treat missing pages as successful responses.
    const responseInit = inject(RESPONSE_INIT, { optional: true });
    if (responseInit) {
      responseInit.status = 404;
    }
  }
}
