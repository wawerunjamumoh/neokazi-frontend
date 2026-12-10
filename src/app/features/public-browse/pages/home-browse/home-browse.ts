import { Component, computed, effect, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { DiscoveryService } from '../../services/discovery';
import { PublicPropertyCard } from '../../components/public-property-card/public-property-card';

@Component({
  selector: 'app-home-browse',
  imports: [PublicPropertyCard],
  templateUrl: './home-browse.html',
  styleUrl: './home-browse.css'
})
export class HomeBrowse implements OnInit {
  discovery = inject(DiscoveryService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  constructor() {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe((params) => this.applyUrlFilters(params));

    effect(() => {
      const types = this.discovery.propertyTypes();
      const type = this.route.snapshot.queryParamMap.get('type');
      if (type && types.length) {
        this.discovery.selectedTypeId.set(this.findType(type)?.id ?? type);
      }
      const location = this.route.snapshot.queryParamMap.get('location');
      if (location && this.discovery.locations().length) {
        this.discovery.selectedLocation.set(
          this.discovery.locations().find((item) => item.toLowerCase() === location.toLowerCase().replace(/-/g, ' '))
          ?? location.replace(/-/g, ' ')
        );
      }
    });
  }

  onSearchInput(event: Event) {
    const val = (event.target as HTMLInputElement).value;
    this.discovery.searchQuery.set(val);
    this.writeFiltersToUrl(true);
  }

  onLocationChange(event: Event) {
    const val = (event.target as HTMLSelectElement).value;
    this.discovery.selectedLocation.set(val);
    this.writeFiltersToUrl();
  }

  onTypeChange(event: Event) {
    const val = (event.target as HTMLSelectElement).value;
    this.discovery.selectedTypeId.set(val);
    this.writeFiltersToUrl();
  }

  onPurposeChange(event: Event) {
    this.discovery.selectedPurpose.set((event.target as HTMLSelectElement).value);
    this.writeFiltersToUrl();
  }

  clearFilter(filter: 'q' | 'location' | 'type' | 'purpose' | 'price') {
    if (filter === 'q') this.discovery.searchQuery.set('');
    if (filter === 'location') this.discovery.selectedLocation.set('');
    if (filter === 'type') this.discovery.selectedTypeId.set('');
    if (filter === 'purpose') this.discovery.selectedPurpose.set('');
    if (filter === 'price') {
      this.discovery.minPrice.set(null);
      this.discovery.maxPrice.set(null);
    }
    this.writeFiltersToUrl();
  }

  onSortChange(event: Event) {
    this.discovery.sortBy.set((event.target as HTMLSelectElement).value as 'default' | 'price-asc' | 'price-desc');
    this.writeFiltersToUrl();
  }

  // Resolves selectedTypeId to its human-readable name for the active filter chip
  activeTypeName = computed(() => {
    const id = this.discovery.selectedTypeId();
    if (!id) return '';
    return this.discovery.propertyTypes().find((t) => t.id === id)?.name ?? '';
  });

  visiblePages = computed(() => {
    const pagination = this.discovery.pagination();
    if (!pagination || pagination.totalPages < 1) return [];

    const pageWindow = 5;
    const start = Math.max(
      1,
      Math.min(pagination.page - Math.floor(pageWindow / 2), pagination.totalPages - pageWindow + 1)
    );
    const end = Math.min(pagination.totalPages, start + pageWindow - 1);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  });

  hasActiveFilters = computed(
    () =>
      Boolean(this.discovery.searchQuery().trim()) ||
      Boolean(this.discovery.selectedLocation()) ||
      Boolean(this.discovery.selectedTypeId()) ||
      Boolean(this.discovery.selectedPurpose()) ||
      this.discovery.minPrice() !== null ||
      this.discovery.maxPrice() !== null
  );

  ngOnInit() {
    if (this.discovery.allListings().length === 0) {
      this.discovery.loadDiscoveryData();
    }
  }

  onPriceInput(target: 'min' | 'max', rawValue: string) {
    const trimmed = rawValue.trim();
    const parsed = trimmed === '' ? null : Number(trimmed);
    const validNumber = parsed !== null && Number.isFinite(parsed) ? parsed : null;

    if (target === 'min') {
      this.discovery.minPrice.set(validNumber);
    } else {
      this.discovery.maxPrice.set(validNumber);
    }
    this.writeFiltersToUrl(true);
  }

  resetAll() {
    this.discovery.resetFilters();
    this.discovery.minPrice.set(null);
    this.discovery.maxPrice.set(null);
    this.discovery.sortBy.set('default');
    this.writeFiltersToUrl();
  }

  goToPage(page: number) {
    this.discovery.loadPage(page);
  }

  private applyUrlFilters(params: ParamMap): void {
    this.discovery.searchQuery.set(params.get('q') ?? '');

    const location = params.get('location') ?? '';
    const matchingLocation = this.discovery.locations().find(
      (item) => item.toLowerCase() === location.toLowerCase().replace(/-/g, ' ')
    );
    this.discovery.selectedLocation.set(matchingLocation ?? location.replace(/-/g, ' '));

    const type = params.get('type') ?? '';
    this.discovery.selectedTypeId.set(type ? (this.findType(type)?.id ?? type) : '');
    this.discovery.selectedPurpose.set(params.get('purpose') ?? '');
    this.discovery.minPrice.set(this.parsePrice(params.get('minPrice')));
    this.discovery.maxPrice.set(this.parsePrice(params.get('maxPrice')));

    const sort = params.get('sort');
    this.discovery.sortBy.set(sort === 'price-asc' || sort === 'price-desc' ? sort : 'default');
  }

  private parsePrice(value: string | null): number | null {
    if (value === null || value.trim() === '') return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  }

  private findType(value: string) {
    const normalized = value.toLowerCase().replace(/[-_\s]/g, '');
    return this.discovery.propertyTypes().find((item) =>
      [item.id, item.slug, item.name].some((candidate) =>
        candidate?.toLowerCase().replace(/[-_\s]/g, '') === normalized
      )
    );
  }

  private writeFiltersToUrl(replaceUrl = false): void {
    const selectedType = this.discovery.propertyTypes().find(
      (item) => item.id === this.discovery.selectedTypeId()
    );
    const typeSlug = selectedType
      ? selectedType.slug || selectedType.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-')
      : this.discovery.selectedTypeId();

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: this.discovery.searchQuery().trim() || null,
        location: this.discovery.selectedLocation().trim().toLowerCase().replace(/\s+/g, '-') || null,
        type: typeSlug || null,
        purpose: this.discovery.selectedPurpose() || null,
        minPrice: this.discovery.minPrice(),
        maxPrice: this.discovery.maxPrice(),
        sort: this.discovery.sortBy() === 'default' ? null : this.discovery.sortBy(),
      },
      queryParamsHandling: 'merge',
      replaceUrl,
    });
  }
}
