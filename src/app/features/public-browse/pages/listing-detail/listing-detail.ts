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

  availableImages() {
    return (this.property()?.images ?? [])
      .filter((image) => typeof image.image_url === 'string' && image.image_url.trim());
  }

  whatsAppUrl(property: PublicProperty): string | null {
    const rawPhone = property.agent?.phone_number
      || property.agent?.phone
      || property.agent_phone_number;
    if (!rawPhone) return null;

    let phone = rawPhone.replace(/\D/g, '');
    if (rawPhone.trim().startsWith('00')) {
      phone = phone.replace(/^00/, '');
    } else if (phone.startsWith('0')) {
      // Public listings use KES and Kenyan locations; convert local format to +254.
      phone = `254${phone.slice(1)}`;
    }
    if (!phone) return null;

    const location = [property.town, property.county].filter(Boolean).join(', ');
    const message = `Hello, I'm interested in ${property.title}${location ? ` in ${location}` : ''}.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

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
