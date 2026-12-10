import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, finalize, map, of, timeout } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { asArray, asRecord } from '../../../core/api-shape';
import {
    PropertyType,
    PublicProperty,
    PublicPropertyPagination
} from '../../../core/models/property.model';

/**
 * Listings are rendered on the server, so every request here also runs during
 * SSR. A cold or unreachable backend must not hold the first paint hostage,
 * hence the bounded timeout and the "keep the previous page" error handling.
 */
const REQUEST_TIMEOUT_MS = 8000;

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
    readonly selectedPurpose = signal<string>('');

    // 2. Customer filter signals
    readonly searchQuery = signal<string>('');
    readonly selectedLocation = signal<string>('');
    readonly selectedTypeId = signal<string>('');

    // 3. Computed signal: automatically recalculates whenever ANY signal above changes!
    readonly filteredListings = computed(() => {
        const query = this.searchQuery().toLowerCase().trim();
        const loc = this.selectedLocation().toLowerCase().trim();
        const typeId = this.selectedTypeId();
        const purpose = this.selectedPurpose().toLowerCase().replace(/[-\s]/g, '_');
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
                (item.title ?? '').toLowerCase().includes(query) ||
                normalizedLocation.includes(query);
            const matchesLocation = !loc || normalizedLocation.includes(loc);
            const matchesType = !typeId || item.propertyType?.id === typeId;
            const itemPurpose = (item.purpose ?? '').toLowerCase().replace(/[-\s]/g, '_');
            const matchesPurpose = !purpose || (purpose === 'short_stay'
                ? /short|weekend|stay/.test(`${itemPurpose} ${item.title ?? ''} ${item.description ?? ''}`.toLowerCase())
                : itemPurpose === purpose);
            const matchesMin = min === null || (Number.isFinite(price) && price >= min);
            const matchesMax = max === null || (Number.isFinite(price) && price <= max);

            return matchesQuery && matchesLocation && matchesType && matchesPurpose && matchesMin && matchesMax;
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
        this.http
            .get<unknown>(`${this.apiUrl}/discovery/locations`)
            .pipe(
                timeout({ first: REQUEST_TIMEOUT_MS }),
                // Locations only feed the filter dropdown; an outage must not
                // break the page.
                catchError(() => of([]))
            )
            .subscribe((response) => this.locations.set(this.normalizeLocations(response)));

        this.http
            .get<unknown>(`${this.apiUrl}/discovery/property-types`)
            .pipe(
                timeout({ first: REQUEST_TIMEOUT_MS }),
                catchError(() => of([]))
            )
            .subscribe((types) => this.propertyTypes.set(asArray<PropertyType>(types)));

        this.loadListings(1);
    }

    private normalizeLocations(response: unknown): string[] {
        const entries = asArray<unknown>(response, 'data', 'locations');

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
        this.http
            .get<unknown>(`${this.apiUrl}/properties/public/listings`, {
                params: { page }
            })
            .pipe(
                timeout({ first: REQUEST_TIMEOUT_MS }),
                catchError(() => of(null)),
                finalize(() => this.isLoading.set(false))
            )
            .subscribe((response) => {
                // A failed request keeps the page that is already on screen.
                if (!response) return;

                this._listings.set(asArray<PublicProperty>(response, 'data'));
                this.pagination.set(this.normalizePagination(asRecord(response)?.['pagination']));
            });
    }

    /** Accepts the documented `{ page, limit, total, totalPages }` object only. */
    private normalizePagination(value: unknown): PublicPropertyPagination | null {
        const record = asRecord(value);
        if (!record) return null;

        const page = Number(record['page']);
        const limit = Number(record['limit']);
        const total = Number(record['total']);
        const totalPages = Number(record['totalPages']);

        if (![page, limit, total, totalPages].every(Number.isFinite)) return null;

        return { page, limit, total, totalPages };
    }

    getListingById(id: string) {
        return this.http
            .get<unknown>(`${this.apiUrl}/properties/public/listings/${id}`)
            .pipe(
                map((res) => {
                    const record = asRecord(res);
                    if (record && 'data' in record && record['data']) return record['data'] as PublicProperty;
                    if (record && 'property' in record && record['property']) return record['property'] as PublicProperty;
                    return (record ?? res) as PublicProperty;
                })
            );
    }

    resetFilters() {
        this.searchQuery.set('');
        this.selectedLocation.set('');
        this.selectedTypeId.set('');
        this.selectedPurpose.set('');
    }
}
