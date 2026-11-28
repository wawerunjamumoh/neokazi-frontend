import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../services/admin';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './overview.html',
})
export class Overview implements OnInit {
  readonly admin = inject(AdminService);

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  activeRate = computed(() => {
    const stats = this.admin.summary();
    if (!stats || stats.totalProperties === 0) return 0;
    return Math.round((stats.activeListings / stats.totalProperties) * 100);
  });

  ngOnInit(): void {
    this.loadOverview();
  }

  loadOverview(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
   

    this.admin.loadDashboard().subscribe({
      next: () => this.isLoading.set(false),
      error: () => {
        this.errorMessage.set('Failed to load platform overview.');
        this.isLoading.set(false);
      },
    });
  }

  formatLogTime(value?: string | Date | null): string {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';

    return new Intl.DateTimeFormat('en-KE', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }
}
