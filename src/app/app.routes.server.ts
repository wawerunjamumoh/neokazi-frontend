import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Every route is rendered on demand by the Node server.
 *
 * Prerendering is deliberately not used: the app shell requests the company
 * profile and listings on boot, so a prerender pass would make the container
 * build depend on the backend being awake. Switch individual static marketing
 * pages to `RenderMode.Prerender` later if that trade-off is acceptable.
 */
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Server,
  },
];
