import { Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AdminService } from '../../services/admin';

@Component({
  selector: 'app-audit-logs',
  imports: [DatePipe],
  template: `
    <h1>System Activity Logs</h1>
    <ul>
      @for (log of admin.logs(); track log.id) {
        <li>
          <strong>{{ log.action }}</strong> by {{ log.actorName }}
          <small>({{ log.createdAt | date:'medium' }})</small>
        </li>
      } @empty {
        <p>No activity logs recorded yet.</p>
      }
    </ul>
  `
})
export class AuditLogs implements OnInit {
  admin = inject(AdminService);
  ngOnInit() { this.admin.loadActivityLogs(); }
}
