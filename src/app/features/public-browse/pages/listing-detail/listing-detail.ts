import { Component, inject, input, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DiscoveryService } from '../../services/discovery';
import { PublicProperty } from '../../../../core/models/property.model';
import { CompanyProfileService } from '../../../../common/company-profile/company-profile';

@Component({
  selector: 'app-listing-detail',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './listing-detail.html',
  styleUrl: './listing-detail.css'
})
export class ListingDetail implements OnInit {
  private discovery = inject(DiscoveryService);
  readonly companyService = inject(CompanyProfileService);

  ngOnInit() {
    this.discovery.getListingById(this.id()).subscribe({
      next: (data) => {
        this.property.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  // Angular Router automatically binds the ':id' route param to this Signal input!
  id = input.required<string>();

  property = signal<PublicProperty | null>(null);
  isLoading = signal(true);

  availableImages() {
    return (this.property()?.images ?? [])
      .filter((image) => typeof image.image_url === 'string' && image.image_url.trim());
  }

  hasAgentPhone(property: PublicProperty): boolean {
    return Boolean(
      property.agent?.phone_number ||
      property.agent?.phone ||
      property.agent_phone_number
    );
  }

  whatsAppUrl(property: PublicProperty): string | null {
    const agentPhone =
      property.agent?.phone_number ||
      property.agent?.phone ||
      property.agent_phone_number;

    const companyHandles = this.companyService.profile()?.socialHandles ?? [];
    const companyWhatsApp = companyHandles.find(
      (h) => h.platform.toLowerCase() === 'whatsapp'
    );
    const companyPhone = companyHandles.find(
      (h) => h.platform.toLowerCase() === 'phone'
    );

    const rawPhone =
      agentPhone ||
      companyWhatsApp?.handle ||
      companyWhatsApp?.url ||
      companyPhone?.handle;

    if (!rawPhone) return null;

    let phone = rawPhone.replace(/\D/g, '');
    if (rawPhone.trim().startsWith('00')) {
      phone = phone.replace(/^00/, '');
    } else if (phone.startsWith('0')) {
      phone = `254${phone.slice(1)}`;
    }
    if (!phone) return null;

    const location = [property.town, property.county].filter(Boolean).join(', ');
    const message = `Hello, I'm interested in ${property.title}${location ? ` in ${location}` : ''}.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }
}
