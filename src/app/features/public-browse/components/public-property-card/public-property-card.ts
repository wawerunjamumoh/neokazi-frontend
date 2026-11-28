import { Component, computed, input, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { formatPropertyLocation, PublicProperty } from '../../../../core/models/property.model';

@Component({
  selector: 'app-public-property-card',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './public-property-card.html',
  styleUrl: './public-property-card.css'
})
export class PublicPropertyCard {
  property = input.required<PublicProperty>();
  displayLocation = computed(() => formatPropertyLocation(this.property()));
  readonly imageLoadFailed = signal(false);

  coverImage() {
    const images = (this.property().images ?? [])
      .filter((image) => typeof image.image_url === 'string' && image.image_url.trim());
    return images.find((image) => image.is_cover)
      ?? [...images].sort((a, b) => a.display_order - b.display_order)[0];
  }

  onImageError(): void {
    this.imageLoadFailed.set(true);
  }
}

