import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { finalize, map, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { asArray, asRecord } from '../../../core/api-shape';
import { CreatePropertyDto, ManagedProperty, PropertyCreateResponse } from '../../../core/models/property.model';

@Injectable({ providedIn: 'root' })
export class PropertyService {
    private http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/properties`;

    private _properties = signal<ManagedProperty[]>([]);
    readonly properties = this._properties.asReadonly();
    readonly isLoading = signal(false);
    readonly loadError = signal<string | null>(null);

    loadAll() {
        this.isLoading.set(true);
        this.loadError.set(null);
        this.http
            .get<unknown>(this.apiUrl)
            .pipe(finalize(() => this.isLoading.set(false)))
            .subscribe({
                next: (data) => this._properties.set(asArray<ManagedProperty>(data)),
                error: () =>
                    this.loadError.set(
                        'Could not load your properties. Check your connection and try again.'
                    )
            });
    }

    getById(id: string) {
        return this.http.get<unknown>(`${this.apiUrl}/${id}`).pipe(
            map((res) => {
                const record = asRecord(res);
                if (record && 'data' in record && record['data']) return record['data'] as ManagedProperty;
                if (record && 'property' in record && record['property']) return record['property'] as ManagedProperty;
                return (record ?? res) as ManagedProperty;
            })
        );
    }

    create(payload: CreatePropertyDto) {
        // The API documents a 201 without a guaranteed body, so keep headers too.
        return this.http.post<PropertyCreateResponse>(this.apiUrl, payload, { observe: 'response' });
    }

    /** Fallback lookup for when the create response carries no property id. */
    findIdByTitle(title: string, price: number) {
        return this.http.get<unknown>(this.apiUrl).pipe(
            map((list) => asArray<ManagedProperty>(list)),
            map((list) => list.filter((p) => p.title === title && Number(p.price) === Number(price)).at(-1)?.id ?? null)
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

    activate(id: string) {
        return this.http.post<ManagedProperty>(`${this.apiUrl}/${id}/activate`, {}).pipe(
            tap(() =>
                this._properties.update((list) =>
                    list.map((p) => (p.id === id ? { ...p, status: 'ACTIVE' } : p))
                )
            )
        );
    }
}
