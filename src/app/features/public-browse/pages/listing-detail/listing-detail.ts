import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { finalize } from 'rxjs';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DiscoveryService } from '../../services/discovery';
import { PublicProperty, PublicPropertyImage } from '../../../../core/models/property.model';
import { CompanyProfileService } from '../../../../common/company-profile/company-profile';
import { environment } from '../../../../../environments/environment';
import { toWhatsAppPhone } from '../../../../core/contact-links';

@Component({
  selector: 'app-listing-detail',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './listing-detail.html',
  styleUrl: './listing-detail.css'
})
export class ListingDetail {
  private discovery = inject(DiscoveryService);
  readonly companyService = inject(CompanyProfileService);

  constructor() {
    // The router reuses this component when only the ':id' param changes, so
    // load from the signal instead of ngOnInit (which would run once).
    effect(() => {
      const id = this.id();
      untracked(() => this.loadProperty(id));
    });
  }

  private loadProperty(id: string) {
    this.isLoading.set(true);
    this.property.set(null);
    this.activeImageIndex.set(0);

    this.discovery
      .getListingById(id)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (data) => this.property.set(data),
        error: () => this.property.set(null),
      });
  }

  // Angular Router automatically binds the ':id' route param to this Signal input!
  id = input.required<string>();

  property = signal<PublicProperty | null>(null);
  isLoading = signal(true);

  readonly images = computed<PublicPropertyImage[]>(() =>
    (this.property()?.images ?? []).filter(
      (image) => typeof image.image_url === 'string' && image.image_url.trim()
    )
  );

  readonly activeImageIndex = signal(0);

  readonly activeImage = computed(() => this.images()[this.activeImageIndex()] ?? null);

  hasAgentPhone(property: PublicProperty): boolean {
    return Boolean(
      property.agent?.phone_number ||
      property.agent?.phone ||
      property.agent_phone_number
    );
  }

  selectImage(index: number): void {
    const total = this.images().length;
    if (!total) return;
    this.activeImageIndex.set((index + total) % total);
  }

  nextImage(): void {
    this.selectImage(this.activeImageIndex() + 1);
  }

  previousImage(): void {
    this.selectImage(this.activeImageIndex() - 1);
  }

  onCarouselKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.nextImage();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.previousImage();
    }
  }

  whatsAppUrl(property: PublicProperty): string | null {
    // Prefer the agent who uploaded/edited the property, then fall back to the
    // company's WhatsApp/phone line from the company profile.
    const agentPhone =
      property.agent?.phone_number ||
      property.agent?.phone ||
      property.agent_phone_number;

    const companyHandles = this.companyService.profile()?.socialHandles ?? [];
    const companyWhatsApp = companyHandles.find(
      (h) => (h.platform ?? '').toLowerCase() === 'whatsapp'
    );
    const companyPhone = companyHandles.find(
      (h) => (h.platform ?? '').toLowerCase() === 'phone'
    );

    // Public listings do not expose an agent phone yet, so the company profile
    // is usually the only source; the environment value is the last resort.
    // Channel `handle` and `url` are free text, so pick the first dialable one
    // instead of trusting their order (e.g. handle 'neokazi', url '0715…').
    const rawPhone = this.firstDialable([
      agentPhone,
      companyWhatsApp?.handle,
      companyWhatsApp?.url,
      companyPhone?.handle,
      companyPhone?.url,
      environment.whatsappNumber
    ]);

    if (!rawPhone) return null;

    const phone = toWhatsAppPhone(rawPhone);
    if (!phone) return null;

    // The message must open with the property name so the agent knows what the
    // enquiry is about before reading anything else.
    const location = [property.town, property.county].filter(Boolean).join(', ');
    const message = `${property.title} — Hello, I'm interested in this property`
      + `${location ? ` in ${location}` : ''}. Please share more details.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  private firstDialable(candidates: (string | null | undefined)[]): string | null {
    for (const candidate of candidates) {
      if (candidate && candidate.replace(/\D/g, '').length >= 9) {
        return candidate;
      }
    }
    return null;
  }
}
