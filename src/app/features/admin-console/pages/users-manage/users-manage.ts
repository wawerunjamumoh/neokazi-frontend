import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { AdminService } from '../../services/admin';
import { User, UserRole } from '../../../../core/models/auth.model';

@Component({
  selector: 'app-users-manage',
  imports: [FormsModule],
  templateUrl: './users-manage.html',
  styleUrl: './users-manage.css'
})
export class UsersManage implements OnInit {
  readonly admin = inject(AdminService);

  readonly searchQuery = signal('');
  readonly roleFilter = signal<'ALL' | UserRole>('ALL');
  readonly isLoading = signal(false);
  readonly actionUserId = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly filteredUsers = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const role = this.roleFilter();

    return this.admin.users().filter((user) => {
      const matchesQuery = !query
        || (user.name ?? '').toLowerCase().includes(query)
        || (user.email ?? '').toLowerCase().includes(query);
      const matchesRole = role === 'ALL' || user.role === role;
      return matchesQuery && matchesRole;
    });
  });

  readonly activeCount = computed(() =>
    this.admin.users().filter((user) => (user.isActive ?? user.is_active) !== false).length
  );

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.admin
      .loadUsers()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        error: (error) => this.errorMessage.set(this.readError(error, 'Unable to load users.')),
      });
  }

  changeRole(user: User, event: Event): void {
    const role = (event.target as HTMLSelectElement).value as 'ADMIN' | 'AGENT';
    if (role === user.role) return;

    this.actionUserId.set(user.id);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.admin.updateUserRole(user.id, role).subscribe({
      next: () => {
        this.actionUserId.set(null);
        this.successMessage.set(`${user.name} is now ${role === 'ADMIN' ? 'an administrator' : 'an agent'}.`);
      },
      error: (error) => {
        this.actionUserId.set(null);
        this.errorMessage.set(this.readError(error, 'Unable to update this user role.'));
      }
    });
  }

  deactivateUser(user: User): void {
    this.actionUserId.set(user.id);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.admin.deactivateUser(user.id).subscribe({
      next: () => {
        this.actionUserId.set(null);
        this.successMessage.set(`${user.name} has been deactivated.`);
      },
      error: (error) => {
        this.actionUserId.set(null);
        this.errorMessage.set(this.readError(error, 'Unable to deactivate this user.'));
      }
    });
  }

  initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || 'U';
  }

  private readError(error: unknown, fallback: string): string {
    const response = error as { error?: { message?: unknown } };
    const message = response.error?.message;
    return Array.isArray(message) ? message.join(' ') : (typeof message === 'string' ? message : fallback);
  }
}
