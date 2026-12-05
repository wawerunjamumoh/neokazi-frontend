import { Component, inject, RESPONSE_INIT } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section style="max-width:42rem; margin:5rem auto; padding:0 1.5rem; text-align:center;">
      <p style="margin:0; color:#A81813; font-weight:700; letter-spacing:.08em; font-size:.8rem;">404</p>
      <h1 style="margin:.75rem 0 0; color:#1A3668; font-size:2rem;">We couldn't find that page</h1>
      <p style="margin:.75rem 0 0; color:#5A6068;">
        The link may be broken, or the listing you're looking for is no longer available.
      </p>
      <div style="margin-top:1.75rem; display:flex; gap:.75rem; justify-content:center; flex-wrap:wrap;">
        <a
          routerLink="/properties"
          style="padding:.7rem 1.1rem; border-radius:.5rem; background:#1A3668; color:#fff; text-decoration:none; font-weight:600;">
          Browse properties
        </a>
        <a
          routerLink="/"
          style="padding:.7rem 1.1rem; border-radius:.5rem; border:1px solid #E2DDD5; background:#fff; color:#1A3668; text-decoration:none; font-weight:600;">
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
