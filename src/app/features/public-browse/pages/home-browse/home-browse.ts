import { Component, inject, OnInit } from '@angular/core';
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

  ngOnInit() {
    this.discovery.loadDiscoveryData();
  }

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
}
