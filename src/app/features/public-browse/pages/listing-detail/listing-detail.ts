import { Component, inject, input, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DiscoveryService } from '../../services/discovery';
import { PublicProperty } from '../../../../core/models/property.model';

@Component({
  selector: 'app-listing-detail',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './listing-detail.html',
  styleUrl: './listing-detail.css'
})
export class ListingDetail implements OnInit {
  private discovery = inject(DiscoveryService);

  // Angular Router automatically binds the ':id' route param to this Signal input!
  id = input.required<string>();

  property = signal<PublicProperty | null>(null);
  isLoading = signal(true);

  ngOnInit() {
    this.discovery.getListingById(this.id()).subscribe({
      next: (data) => {
        this.property.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }
}
