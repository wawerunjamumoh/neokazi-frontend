import { Component, computed, inject, input, OnInit } from '@angular/core';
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


  onSearchInput(event: Event) {
    const val = (event.target as HTMLInputElement).value;
    this.discovery.searchQuery.set(val);
  }

  onLocationChange(event: Event) {
    const val = (event.target as HTMLSelectElement).value;
    this.discovery.selectedLocation.set(val);
  }

  onTypeChange(event: Event) {
    const val = (event.target as HTMLSelectElement).value;
    this.discovery.selectedTypeId.set(val);
  }

  // Bound automatically from URL query params (?q=&location=&type=)
  q = input<string>('');
  location = input<string>('');
  type = input<string>('');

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
      this.discovery.minPrice() !== null ||
      this.discovery.maxPrice() !== null
  );

  ngOnInit() {
    if (this.discovery.allListings().length === 0) {
      this.discovery.loadDiscoveryData();
    }

    if (this.q()) this.discovery.searchQuery.set(this.q());
    if (this.location()) this.discovery.selectedLocation.set(this.location());
    if (this.type()) this.discovery.selectedTypeId.set(this.type());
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
  }

  resetAll() {
    this.discovery.resetFilters();
    this.discovery.minPrice.set(null);
    this.discovery.maxPrice.set(null);
    this.discovery.sortBy.set('default');
  }

  goToPage(page: number) {
    this.discovery.loadPage(page);
  }
}
