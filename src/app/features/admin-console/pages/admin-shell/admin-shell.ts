import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div style="display: flex; min-height: 85vh;">
      <aside style="width: 220px; background: #1e293b; color: white; padding: 1.5rem;">
        <h3>Admin Console</h3>
        <nav style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 1.5rem;">
          <a routerLink="/admin/overview" routerLinkActive="active" style="color: white;">Dashboard</a>
          <a routerLink="/admin/users" routerLinkActive="active" style="color: white;">Agents & Users</a>
          <a routerLink="/admin/types" routerLinkActive="active" style="color: white;">Property Types</a>
          <a routerLink="/admin/logs" routerLinkActive="active" style="color: white;">Activity Logs</a>
          <hr style="width: 100%; border-color: #334155;" />
          <a routerLink="/workspace" style="color: #93c5fd;">Manage Properties →</a>
        </nav>
      </aside>

      <main style="flex: 1; padding: 2rem;">
        <router-outlet />
      </main>
    </div>
  `
})
export class AdminShell {}
