import { Component, inject, OnInit } from '@angular/core';
import { AdminService } from '../../services/admin';

@Component({
  selector: 'app-overview',
  template: `
    <h1>Platform Overview</h1>
    @if (admin.summary(); as stats) {
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem;">
        <div class="kpi"><h3>Total Properties</h3><strong>{{ stats.totalProperties }}</strong></div>
        <div class="kpi"><h3>Active Listings</h3><strong>{{ stats.activeListings }}</strong></div>
        <div class="kpi"><h3>Agents</h3><strong>{{ stats.totalAgents }}</strong></div>
        <div class="kpi"><h3>Archived</h3><strong>{{ stats.archivedProperties }}</strong></div>
      </div>
    } @else {
      <p>Loading metrics...</p>
    }
  `,
  styles: [`.kpi { border: 1px solid #cbd5e1; padding: 1.25rem; border-radius: 8px; } strong { font-size: 1.75rem; }`]
})
export class Overview implements OnInit {
  admin = inject(AdminService);
  ngOnInit() { this.admin.loadDashboard(); }
}
