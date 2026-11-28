import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment.development';
import {
    PropertyType,
    PublicProperty,
    PublicPropertyListResponse,
    PublicPropertyPagination
} from '../../../core/models/property.model';

@Injectable({ providedIn: 'root' })
export class DiscoveryService {
    private http = inject(HttpClient);
    private readonly apiUrl = environment.apiUrl;

    // 1. Raw API state signals
    private _listings = signal<PublicProperty[]>([]);
    readonly locations = signal<string[]>([]);
    readonly propertyTypes = signal<PropertyType[]>([]);
    readonly isLoading = signal<boolean>(false);
    readonly pagination = signal<PublicPropertyPagination | null>(null);
    readonly allListings = this._listings.asReadonly();
    readonly featuredListings = computed(() => this._listings().slice(0, 6));

    readonly minPrice = signal<number | null>(null);
    readonly maxPrice = signal<number | null>(null);
    readonly sortBy = signal<'default' | 'price-asc' | 'price-desc'>('default');

    // 2. Customer filter signals
    readonly searchQuery = signal<string>('');
    readonly selectedLocation = signal<string>('');
    readonly selectedTypeId = signal<string>('');

    // 3. Computed signal: automatically recalculates whenever ANY signal above changes!
    readonly filteredListings = computed(() => {
        const query = this.searchQuery().toLowerCase().trim();
        const loc = this.selectedLocation().toLowerCase().trim();
        const typeId = this.selectedTypeId();
        const min = this.minPrice();
        const max = this.maxPrice();
        const sort = this.sortBy();

        const filtered = this._listings().filter((item) => {
            const itemLocation = [item.area, item.town, item.county]
                .filter((part): part is string => Boolean(part))
                .join(', ');
            const normalizedLocation = itemLocation.toLowerCase();
            const price = Number(item.price);

            const matchesQuery =
                !query ||
                item.title.toLowerCase().includes(query) ||
                normalizedLocation.includes(query);
            const matchesLocation = !loc || normalizedLocation.includes(loc);
            const matchesType = !typeId || item.propertyType?.id === typeId;
            const matchesMin = min === null || (Number.isFinite(price) && price >= min);
            const matchesMax = max === null || (Number.isFinite(price) && price <= max);

            return matchesQuery && matchesLocation && matchesType && matchesMin && matchesMax;
        });

        if (sort === 'price-asc') {
            return [...filtered].sort((a, b) => Number(a.price) - Number(b.price));
        }
        if (sort === 'price-desc') {
            return [...filtered].sort((a, b) => Number(b.price) - Number(a.price));
        }
        return filtered;
    });

    // Load initial discovery data
    loadDiscoveryData() {
        this.http.get<unknown>(`${this.apiUrl}/discovery/locations`).subscribe({
            next: (response) => this.locations.set(this.normalizeLocations(response))
        });

        this.http.get<PropertyType[]>(`${this.apiUrl}/discovery/property-types`).subscribe({
            next: (types) => this.propertyTypes.set(types)
        });

        this.loadListings(1);
    }

    private normalizeLocations(response: unknown): string[] {
        const payload = response && typeof response === 'object' && !Array.isArray(response)
            ? response as Record<string, unknown>
            : null;
        const entries = Array.isArray(response)
            ? response
            : Array.isArray(payload?.['data'])
                ? payload['data']
                : Array.isArray(payload?.['locations'])
                    ? payload['locations']
                    : [];

        const values = entries.flatMap((entry): string[] => {
            if (typeof entry === 'string') {
                return [entry.trim()].filter(Boolean);
            }
            if (!entry || typeof entry !== 'object') {
                return [];
            }

            const location = entry as Record<string, unknown>;
            const fields = ['name', 'label', 'area', 'town', 'county', 'city', 'neighborhood', 'location'];
            return fields.flatMap((field) => {
                const value = location[field];
                if (typeof value === 'string') return [value.trim()].filter(Boolean);
                if (value && typeof value === 'object' && !Array.isArray(value)) {
                    return this.normalizeLocations([value]);
                }
                return [];
            });
        });

        return [...new Set(values)];
    }

    loadPage(page: number) {
        const totalPages = this.pagination()?.totalPages ?? 1;
        if (page >= 1 && page <= totalPages) {
            this.loadListings(page);
        }
    }

    private loadListings(page: number) {
        this.isLoading.set(true);
        this.http.get<PublicPropertyListResponse>(`${this.apiUrl}/properties/public/listings`, {
            params: { page }
        }).subscribe({
            next: (response) => {
                this._listings.set(response.data);
                this.pagination.set(response.pagination);
                this.isLoading.set(false);
            },
            error: () => this.isLoading.set(false)
        });
    }

    getListingById(id: string) {
        return this.http.get<PublicProperty>(`${this.apiUrl}/properties/public/listings/${id}`);
    }

    resetFilters() {
        this.searchQuery.set('');
        this.selectedLocation.set('');
        this.selectedTypeId.set('');
    }
}
