import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { asArray, asRecord } from '../../../core/api-shape';
import { User } from '../../../core/models/auth.model';
import { ActivityLog, AdminPropertyType, DashboardSummary } from '../../../core/models/admin.model';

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
        return this.http.get<unknown>(`${this.api}/dashboard/summary`).pipe(
            map((res): DashboardSummary => {
                const record = asRecord(res) ?? {};
                const properties = asRecord(record['properties']) ?? {};
                const agents = asRecord(record['agents']) ?? {};
                return {
                    totalProperties: Number(properties['total'] ?? 0),
                    activeListings: Number(properties['published'] ?? 0),
                    totalAgents: Number(agents['total'] ?? 0),
                    archivedProperties: Number(properties['archived'] ?? 0),
                };
            }),
            tap((mapped) => this.summary.set(mapped))
        );
    }
    // --- Users & Agents ---
    loadUsers() {
        return this.http.get<unknown>(`${this.api}/users`).pipe(
            map((res) => asArray<User>(res, 'users')),
            tap((users) => this.users.set(users))
        );
    }
    updateUserRole(userId: string, role: 'ADMIN' | 'AGENT') {
        return this.http.patch<unknown>(`${this.api}/users/${userId}`, { role }).pipe(
            map((res) => {
                const record = asRecord(res);
                return ((record && 'user' in record && record['user'])
                    ? record['user']
                    : (record ?? res)) as User;
            }),
            tap((updated) =>
                this.users.update((list) => list.map((u) => (u.id === userId ? { ...u, ...updated } : u)))
            )
        );
    }

    deactivateUser(userId: string) {
        return this.http.patch<unknown>(`${this.api}/users/${userId}/deactivate`, {}).pipe(
            tap(() =>
                this.users.update((list) =>
                    list.map((u) => (u.id === userId ? { ...u, isActive: false } : u))
                )
            )
        );
    }

    // --- Property Agent Assignments ---
    getPropertyAssignments(propertyId: string) {
        return this.http
            .get<unknown>(`${this.api}/properties/${propertyId}/assignments`)
            .pipe(map((res) => asArray<User>(res, 'agents', 'assignments')));
    }

    setPropertyAssignments(propertyId: string, agentIds: string[]) {
        return this.http.put(`${this.api}/properties/${propertyId}/assignments`, { agentIds });
    }

    // --- Property Types ---
    loadPropertyTypes() {
        return this.http.get<unknown>(`${this.api}/discovery/property-types`).pipe(
            map((res) => asArray<AdminPropertyType>(res, 'propertyTypes', 'types')),
            tap((types) => this.propertyTypes.set(types))
        );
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
        return this.http
            .get<unknown>(`${this.api}/activity-logs`, { params: { page, limit } })
            .pipe(
                map((res) => asArray<ActivityLog>(res, 'data', 'logs', 'items')),
                tap((logs) => this.logs.set(logs))
            );
    }
}
