import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment.development';
import { PropertyType, PublicProperty } from '../../../core/models/property.model';

@Injectable({ providedIn: 'root' })
export class DiscoveryService {
    private http = inject(HttpClient);
    private readonly apiUrl = environment.apiUrl;

    // 1. Raw API state signals
    private _listings = signal<PublicProperty[]>([]);
    readonly locations = signal<string[]>([]);
    readonly propertyTypes = signal<PropertyType[]>([]);
    readonly isLoading = signal<boolean>(false);

    // 2. Customer filter signals
    readonly searchQuery = signal<string>('');
    readonly selectedLocation = signal<string>('');
    readonly selectedTypeId = signal<string>('');

    // 3. Computed signal: automatically recalculates whenever ANY signal above changes!
    readonly filteredListings = computed(() => {
        const query = this.searchQuery().toLowerCase().trim();
        const loc = this.selectedLocation();
        const typeId = this.selectedTypeId();

        return this._listings().filter((item) => {
            const matchesQuery =
                !query ||
                item.title.toLowerCase().includes(query) ||
                item.location.toLowerCase().includes(query);

            const matchesLocation = !loc || item.location === loc;
            const matchesType = !typeId || item.propertyType?.id === typeId;

            return matchesQuery && matchesLocation && matchesType;
        });
    });

    // Load initial discovery data
    loadDiscoveryData() {
        this.isLoading.set(true);

        this.http.get<string[]>(`${this.apiUrl}/discovery/locations`).subscribe({
            next: (locs) => this.locations.set(locs)
        });

        this.http.get<PropertyType[]>(`${this.apiUrl}/discovery/property-types`).subscribe({
            next: (types) => this.propertyTypes.set(types)
        });

        this.http.get<PublicProperty[]>(`${this.apiUrl}/properties/public/listings`).subscribe({
            next: (data) => {
                this._listings.set(data);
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
