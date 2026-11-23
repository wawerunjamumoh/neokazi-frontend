import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { CreatePropertyDto, ManagedProperty } from '../../../core/models/property.model';

@Injectable({ providedIn: 'root' })
export class PropertyService {
    private http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/properties`;

    private _properties = signal<ManagedProperty[]>([]);
    readonly properties = this._properties.asReadonly();
    readonly isLoading = signal(false);

    loadAll() {
        this.isLoading.set(true);
        this.http.get<ManagedProperty[]>(`${this.apiUrl}/`).subscribe({
            next: (data) => {
                this._properties.set(data);
                this.isLoading.set(false);
            },
            error: () => this.isLoading.set(false)
        });
    }

    getById(id: string) {
        return this.http.get<ManagedProperty>(`${this.apiUrl}/${id}`);
    }

    create(payload: CreatePropertyDto) {
        return this.http.post<ManagedProperty>(`${this.apiUrl}/`, payload).pipe(
            tap((created) => this._properties.update((list) => [created, ...list]))
        );
    }

    update(id: string, payload: Partial<CreatePropertyDto>) {
        return this.http.patch<ManagedProperty>(`${this.apiUrl}/${id}`, payload).pipe(
            tap((updated) =>
                this._properties.update((list) => list.map((p) => (p.id === id ? updated : p)))
            )
        );
    }

    archive(id: string) {
        return this.http.post<ManagedProperty>(`${this.apiUrl}/${id}/archive`, {}).pipe(
            tap(() =>
                this._properties.update((list) =>
                    list.map((p) => (p.id === id ? { ...p, status: 'ARCHIVED' } : p))
                )
            )
        );
    }
}
