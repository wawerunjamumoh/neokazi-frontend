import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin-shell">
      <aside class="admin-sidebar">
        <h3>Admin Console</h3>
        <nav>
          <a routerLink="/admin/overview" routerLinkActive="active">Dashboard</a>
          <a routerLink="/admin/users" routerLinkActive="active">Agents & Users</a>
          <a routerLink="/admin/types" routerLinkActive="active">Property Types</a>
          <a routerLink="/admin/company-profile" routerLinkActive="active">Company Profile</a>
          <a routerLink="/admin/logs" routerLinkActive="active">Activity Logs</a>
          <hr />
          <a routerLink="/workspace" class="workspace-link">Manage Properties →</a>
        </nav>
      </aside>

      <main class="admin-main">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .admin-shell { min-height: 85vh; display: flex; }
    .admin-sidebar {
      width: 220px;
      flex: 0 0 220px;
      background: #1A3668; /* Neo Kazi Brand Navy */
      color: white;
      padding: 1.5rem;
    }
    .admin-sidebar h3 {
      margin: 0;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.125rem;
      font-weight: 700;
    }
    .admin-sidebar nav {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      margin-top: 1.5rem;
    }
    .admin-sidebar a {
      color: rgba(255, 255, 255, 0.8);
      text-decoration: none;
      padding: 0.55rem 0.75rem;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 500;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .admin-sidebar a:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }
    .admin-sidebar a.active {
      background: rgba(255, 255, 255, 0.18);
      color: #ffffff;
      font-weight: 600;
    }
    .admin-sidebar hr {
      width: 100%;
      border: none;
      border-top: 1px solid rgba(255, 255, 255, 0.15);
      margin: 0.5rem 0;
    }
    .admin-sidebar a.workspace-link {
      color: #93c5fd;
    }
    .admin-main {
      min-width: 0;
      flex: 1;
      padding: 2rem;
      background: #F9F7F4; /* Neo Kazi Warm Alabaster */
    }
    @media (max-width: 800px) {
      .admin-shell { flex-direction: column; }
      .admin-sidebar { width: 100%; flex-basis: auto; padding: 1rem; }
      .admin-sidebar nav { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 1rem; }
      .admin-sidebar hr { display: none; }
      .admin-main { padding: 1.25rem 1rem 3rem; }
    }
    @media (max-width: 420px) {
      .admin-sidebar nav { grid-template-columns: 1fr; }
    }
  `]
})
export class AdminShell {}
