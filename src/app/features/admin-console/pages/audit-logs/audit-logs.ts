import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { finalize } from 'rxjs';
import { AdminService } from '../../services/admin';
import { ActivityLog } from '../../../../core/models/admin.model';

@Component({
  selector: 'app-audit-logs',
  imports: [DatePipe],
  templateUrl: './audit-logs.html',
  styleUrl: './audit-logs.css'
})
export class AuditLogs implements OnInit {
  readonly admin = inject(AdminService);
  readonly searchQuery = signal('');
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly page = signal(1);
  readonly limit = 20;

  readonly filteredLogs = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) return this.admin.logs();

    return this.admin.logs().filter((log) =>
      this.actorName(log).toLowerCase().includes(query)
      || (log.action ?? '').toLowerCase().includes(query)
      || (log.resource ?? '').toLowerCase().includes(query)
    );
  });

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(page = this.page()): void {
    this.page.set(page);
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.admin
      .loadActivityLogs(page, this.limit)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        error: () => this.errorMessage.set('Unable to load activity logs. Please try again.'),
      });
  }

  actorName(log: ActivityLog): string {
    return log.actorName
      ?? log.actor_name
      ?? log.actor?.name
      ?? log.actor?.email
      ?? 'System';
  }

  logDate(log: ActivityLog): string {
    return log.createdAt ?? log.created_at ?? '';
  }

  logStatus(log: ActivityLog): string {
    return log.status ?? 'SUCCESS';
  }

  resourceName(log: ActivityLog): string {
    return log.resource ?? log.targetId ?? log.target_id ?? 'Platform';
  }

  initials(name: string): string {
    return name.split(/\s+/).filter(Boolean).slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase()).join('') || 'SY';
  }

  exportLogs(): void {
    const rows = this.filteredLogs();
    if (!rows.length) return;

    const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const csv = [
      ['Actor', 'Action', 'Resource', 'Status', 'Date'],
      ...rows.map((log) => [
        this.actorName(log),
        log.action,
        this.resourceName(log),
        this.logStatus(log),
        this.logDate(log)
      ])
    ].map((row) => row.map((value) => escape(String(value))).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit-logs-page-${this.page()}.csv`;
    link.click();
    // Revoking synchronously can cancel the download in Firefox/Safari.
    setTimeout(() => URL.revokeObjectURL(url));
  }
}
