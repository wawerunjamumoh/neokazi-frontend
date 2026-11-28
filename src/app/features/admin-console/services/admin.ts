import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { User } from '../../../core/models/auth.model';
import { ActivityLog, ActivityLogListResponse, AdminPropertyType, DashboardSummary, DashboardSummaryApiResponse } from '../../../core/models/admin.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
    private http = inject(HttpClient);
    private readonly api = environment.apiUrl;

    readonly summary = signal<DashboardSummary | null>(null);
    readonly loadingSummary = signal<boolean>(false);
    readonly summaryError = signal<string | null>(null);

    readonly users = signal<User[]>([]);
    readonly propertyTypes = signal<AdminPropertyType[]>([]);
    readonly logs = signal<ActivityLog[]>([]);

    // --- Dashboard ---
    loadDashboard() {
        return this.http
            .get<DashboardSummaryApiResponse>(`${this.api}/dashboard/summary`)
            .pipe(
                map((res): DashboardSummary => ({
                    totalProperties: res.properties?.total ?? 0,
                    activeListings: res.properties?.published ?? 0,
                    totalAgents: res.agents?.total ?? 0,
                    archivedProperties: res.properties?.archived ?? 0,
                })),
                tap((mapped) => this.summary.set(mapped))
            );
    }
    // --- Users & Agents ---
    loadUsers(): void {
        this.http
            .get<User[]>(`${this.api}/users/`)
            .subscribe((res) => this.users.set(res));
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
    loadPropertyTypes() {
        this.http.get<AdminPropertyType[]>(`${this.api}/discovery/property-types`).subscribe({
            next: (types) => this.propertyTypes.set(types)
        });
    }

    createPropertyType(payload: { name: string; slug: string; is_active: boolean }) {
        return this.http.post<AdminPropertyType>(`${this.api}/properties/property-type`, payload).pipe(
            tap((created) => this.propertyTypes.update((list) => [created, ...list]))
        );
    }

    updatePropertyType(id: string, payload: { name?: string; slug?: string; is_active?: boolean }) {
        return this.http.patch<AdminPropertyType>(`${this.api}/properties/property-type/${id}`, payload).pipe(
            tap((updated) =>
                this.propertyTypes.update((list) =>
                    list.map((type) => (type.id === id ? { ...type, ...updated } : type))
                )
            )
        );
    }

    deactivatePropertyType(id: string) {
        return this.http.post<AdminPropertyType>(`${this.api}/properties/property-type/${id}/deactivate`, {}).pipe(
            tap((updated) =>
                this.propertyTypes.update((list) =>
                    list.map((type) =>
                        type.id === id
                            ? { ...type, ...updated, is_active: updated.is_active ?? false, isActive: false }
                            : type
                    )
                )
            )
        );
    }

    // --- Activity Logs ---
    loadActivityLogs(page = 1, limit = 20) {
        this.http.get<ActivityLog[] | ActivityLogListResponse>(`${this.api}/activity-logs`, {
            params: { page, limit }
        }).subscribe((response) => {
            if (Array.isArray(response)) {
                this.logs.set(response);
                return;
            }
            this.logs.set(response.data ?? response.logs ?? response.items ?? []);
        });
    }
}
