import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { User } from '../../../core/models/auth.model';
import { ActivityLog, AdminPropertyType, DashboardSummary } from '../../../core/models/admin.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
    private http = inject(HttpClient);
    private readonly api = environment.apiUrl;

    readonly summary = signal<DashboardSummary | null>(null);
    readonly users = signal<User[]>([]);
    readonly propertyTypes = signal<AdminPropertyType[]>([]);
    readonly logs = signal<ActivityLog[]>([]);

    // --- Dashboard ---
    loadDashboard() {
        this.http.get<DashboardSummary>(`${this.api}/dashboard/summary`).subscribe((res) => this.summary.set(res));
    }

    // --- Users & Agents ---
    loadUsers() {
        this.http.get<User[]>(`${this.api}/users/`).subscribe((res) => this.users.set(res));
    }

    updateUserRole(userId: string, role: 'ADMIN' | 'AGENT') {
        return this.http.patch<User>(`${this.api}/users/${userId}`, { role }).pipe(
            tap((updated) => this.users.update((list) => list.map((u) => (u.id === userId ? updated : u))))
        );
    }

    deactivateUser(userId: string) {
        return this.http.patch<User>(`${this.api}/users/${userId}/deactivate`, {}).pipe(
            tap(() =>
                this.users.update((list) =>
                    list.map((u) => (u.id === userId ? { ...u, isActive: false } : u))
                )
            )
        );
    }

    // --- Property Agent Assignments ---
    getPropertyAssignments(propertyId: string) {
        return this.http.get<User[]>(`${this.api}/properties/${propertyId}/assignments/`);
    }

    setPropertyAssignments(propertyId: string, agentIds: string[]) {
        return this.http.put(`${this.api}/properties/${propertyId}/assignments/`, { agentIds });
    }

    // --- Property Types ---
    createPropertyType(name: string) {
        return this.http.post<AdminPropertyType>(`${this.api}/properties/property-type`, { name }).pipe(
            tap((created) => this.propertyTypes.update((list) => [...list, created]))
        );
    }

    deactivatePropertyType(id: string) {
        return this.http.post(`${this.api}/properties/property-type/${id}/deactivate`, {}).pipe(
            tap(() =>
                this.propertyTypes.update((list) =>
                    list.map((t) => (t.id === id ? { ...t, isActive: false } : t))
                )
            )
        );
    }

    // --- Activity Logs ---
    loadActivityLogs() {
        this.http.get<ActivityLog[]>(`${this.api}/activity-logs/`).subscribe((res) => this.logs.set(res));
    }
}
