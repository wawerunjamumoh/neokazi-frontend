import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DiscoveryService } from '../../services/discovery';
import { PublicPropertyCard } from '../../components/public-property-card/public-property-card';
import { NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, PublicPropertyCard, NgOptimizedImage],
  templateUrl: './landing.html',
  styleUrl: './landing.css'
})
export class Landing implements OnInit {
  discovery = inject(DiscoveryService);
  private router = inject(Router);

  // Local hero form state
  heroQuery = signal('');
  heroLocation = signal('');
  heroTypeId = signal('');

  ngOnInit() {
    if (this.discovery.allListings().length === 0) {
      this.discovery.loadDiscoveryData();
    }
  }

  onHeroSearch(event: Event) {
    event.preventDefault();
    this.discovery.searchQuery.set(this.heroQuery());
    this.discovery.selectedLocation.set(this.heroLocation());
    this.discovery.selectedTypeId.set(this.heroTypeId());

    this.router.navigate(['/properties'], {
      queryParams: {
        q: this.heroQuery() || null,
        location: this.heroLocation() || null,
        type: this.heroTypeId() || null
      }
    });
  }

  browseLocation(location: string) {
    this.discovery.resetFilters();
    this.discovery.selectedLocation.set(location);
    this.router.navigate(['/properties'], { queryParams: { location } });
  }

  browseCategory(typeId: string) {
    this.discovery.resetFilters();
    this.discovery.selectedTypeId.set(typeId);
    this.router.navigate(['/properties'], { queryParams: { type: typeId } });
  }
}
